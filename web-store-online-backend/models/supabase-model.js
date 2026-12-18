import { randomUUID } from 'node:crypto';
import { supabase, throwSupabaseError } from '../database/supabase.js';

const HIDDEN_FIELDS = new Set(['password', 'passwordResetToken', 'passwordResetExpires']);

function clone(value) {
    return value == null ? value : structuredClone(value);
}

function projectDocument(document, projection, includeHidden) {
    const output = clone(document);
    if (!includeHidden) for (const field of HIDDEN_FIELDS) delete output[field];
    if (!projection) return output;

    const tokens = String(projection).split(/\s+/).filter(Boolean);
    const included = tokens.filter((field) => !field.startsWith('-') && !field.startsWith('+'));
    const excluded = tokens.filter((field) => field.startsWith('-')).map((field) => field.slice(1));
    const explicitlyIncluded = tokens.some((field) => field.startsWith('+'));
    if (included.length) {
        const selected = { _id: output._id };
        for (const field of included) if (field in output) selected[field] = output[field];
        return selected;
    }
    for (const field of excluded) delete output[field];
    if (explicitlyIncluded) {
        for (const token of tokens.filter((field) => field.startsWith('+'))) {
            const field = token.slice(1);
            if (field in document) output[field] = document[field];
        }
    }
    return output;
}

function applyUpdate(document, update = {}) {
    const setValues = update.$set || update;
    for (const [path, value] of Object.entries(setValues)) {
        if (path.startsWith('$')) continue;
        const parts = path.split('.');
        let cursor = document;
        for (const part of parts.slice(0, -1)) cursor = cursor[part] ??= {};
        cursor[parts.at(-1)] = clone(value);
    }
    for (const [path, value] of Object.entries(update.$inc || {})) {
        const parts = path.split('.');
        let cursor = document;
        for (const part of parts.slice(0, -1)) cursor = cursor[part] ??= {};
        const key = parts.at(-1);
        cursor[key] = Number(cursor[key] || 0) + Number(value);
    }
    for (const path of Object.keys(update.$unset || {})) {
        const parts = path.split('.');
        let cursor = document;
        for (const part of parts.slice(0, -1)) cursor = cursor?.[part];
        if (cursor) delete cursor[parts.at(-1)];
    }
    return document;
}

class SupabaseQuery {
    constructor(Model, filter, { single = false, projection = null } = {}) {
        this.Model = Model;
        this.filter = filter || {};
        this.single = single;
        this.projection = projection;
        this.sortSpec = {};
        this.offset = 0;
        this.pageSize = 1000;
        this.includeHidden = false;
        this.returnLean = false;
    }

    sort(value = {}) { this.sortSpec = value; return this; }
    skip(value = 0) { this.offset = Math.max(0, Number(value) || 0); return this; }
    limit(value = 100) { this.pageSize = Math.max(0, Number(value) || 0); return this; }
    lean() { this.returnLean = true; return this; }
    populate() { return this; }
    select(value) {
        this.projection = value;
        this.includeHidden = String(value).split(/\s+/).some((field) => field.startsWith('+'));
        return this;
    }

    async exec() {
        const { data, error } = await supabase.rpc('query_app_documents', {
            p_collection: this.Model.collection,
            p_filter: this.filter,
            p_sort: this.sortSpec,
            p_offset: this.offset,
            p_limit: this.single ? 1 : this.pageSize,
        });
        throwSupabaseError(error, `Query ${this.Model.collection}`);
        const rows = (data || []).map((row) => {
            const value = { ...row.document, _id: row.id };
            value.createdAt ??= row.created_at;
            value.updatedAt ??= row.updated_at;
            const projected = projectDocument(value, this.projection, this.includeHidden);
            return this.returnLean ? projected : new this.Model(projected, { persisted: true });
        });
        return this.single ? (rows[0] || null) : rows;
    }

    then(resolve, reject) { return this.exec().then(resolve, reject); }
    catch(reject) { return this.exec().catch(reject); }
    finally(callback) { return this.exec().finally(callback); }
}

export class SupabaseDocument {
    constructor(Model, input = {}, options = {}) {
        this._model = Model;
        this._persisted = Boolean(options.persisted);
        Object.assign(this, clone(input));
        this._id ??= randomUUID();
    }

    toObject() {
        const output = {};
        for (const [key, value] of Object.entries(this)) if (!key.startsWith('_model') && key !== '_persisted') output[key] = clone(value);
        return this._model.transform ? this._model.transform(output) : output;
    }

    rawObject() {
        const output = {};
        for (const [key, value] of Object.entries(this)) if (!key.startsWith('_model') && key !== '_persisted') output[key] = clone(value);
        return output;
    }

    toJSON() { return this.toObject(); }

    async save() {
        const document = this.rawObject();
        const now = new Date().toISOString();
        document._id = String(this._id);
        document.createdAt ??= now;
        document.updatedAt = now;
        if (this._model.beforeSave) await this._model.beforeSave(document);
        const { error } = await supabase.from('app_documents').upsert({
            collection: this._model.collection,
            id: document._id,
            document,
            created_at: document.createdAt,
            updated_at: document.updatedAt,
        }, { onConflict: 'collection,id' });
        throwSupabaseError(error, `Save ${this._model.collection}`);
        Object.assign(this, document, { _persisted: true });
        return this;
    }
}

export function createSupabaseModel({ name, collection, defaults = () => ({}), hidden = true, beforeSave, transform }) {
    class Model extends SupabaseDocument {
        static modelName = name;
        static collection = collection;
        static defaults = defaults;
        static beforeSave = beforeSave;
        static transform = transform;

        constructor(input = {}, options = {}) {
            super(Model, { ...defaults(), ...input }, options);
        }

        static find(filter = {}, projection = null) { return new SupabaseQuery(Model, filter, { projection }); }
        static findOne(filter = {}) { return new SupabaseQuery(Model, filter, { single: true }); }
        static findById(id) { return Model.findOne({ _id: String(id) }); }
        static async countDocuments(filter = {}) {
            const { data, error } = await supabase.rpc('count_app_documents', { p_collection: collection, p_filter: filter });
            throwSupabaseError(error, `Count ${collection}`);
            return Number(data || 0);
        }
        static async exists(filter = {}) { const row = await Model.findOne(filter).select('_id').lean(); return row ? { _id: row._id } : null; }
        static async distinct(field, filter = {}) {
            const documents = await Model.find(filter).lean();
            const values = documents.map((document) => document[field]).filter((value) => value !== undefined && value !== null);
            return [...new Set(values)];
        }
        static async create(input) { const document = new Model(input); return document.save(); }
        static async insertMany(inputs = []) { const result = []; for (const input of inputs) result.push(await Model.create(input)); return result; }
        static async findByIdAndUpdate(id, update, options = {}) { return Model.findOneAndUpdate({ _id: String(id) }, update, options); }
        static async findOneAndUpdate(filter, update, options = {}) {
            let document = await Model.findOne(filter);
            if (!document && !options.upsert) return null;
            if (!document) document = new Model(update.$setOnInsert || {});
            const before = options.new ? null : document.toObject();
            applyUpdate(document, update);
            await document.save();
            return options.new ? document : before;
        }
        static async findByIdAndDelete(id) {
            const document = await Model.findById(id);
            if (!document) return null;
            const { error } = await supabase.from('app_documents').delete().eq('collection', collection).eq('id', String(id));
            throwSupabaseError(error, `Delete ${collection}`);
            return document;
        }
        static async updateOne(filter, update) {
            const document = await Model.findOne(filter);
            if (!document) return { matchedCount: 0, modifiedCount: 0 };
            applyUpdate(document, update);
            await document.save();
            return { matchedCount: 1, modifiedCount: 1 };
        }
        static async deleteOne(filter) {
            const document = await Model.findOne(filter);
            if (!document) return { deletedCount: 0 };
            await Model.findByIdAndDelete(document._id);
            return { deletedCount: 1 };
        }
    }
    Model.hiddenFields = hidden ? HIDDEN_FIELDS : new Set();
    return Model;
}
