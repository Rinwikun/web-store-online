import { randomUUID } from 'node:crypto';
import path from 'node:path';
import { supabase, throwSupabaseError } from './supabase.js';

const PRODUCT_BUCKET = 'product-media';
const PROOF_BUCKET = 'order-proofs';

export async function ensureStorageBuckets() {
    const { data, error } = await supabase.storage.listBuckets();
    throwSupabaseError(error, 'List Supabase Storage buckets');
    const buckets = new Map((data || []).map((bucket) => [bucket.name, bucket]));
    // Batas bucket tidak boleh melebihi batas file proyek, jadi kedua bucket
    // mewarisi batas yang diatur di Supabase Storage Settings.
    if (!buckets.has(PRODUCT_BUCKET)) {
        const result = await supabase.storage.createBucket(PRODUCT_BUCKET, { public: true });
        throwSupabaseError(result.error, 'Create product media bucket');
    }
    if (!buckets.has(PROOF_BUCKET)) {
        const result = await supabase.storage.createBucket(PROOF_BUCKET, { public: false });
        throwSupabaseError(result.error, 'Create order proof bucket');
    }
}

function safeFileName(file) {
    const ext = path.extname(file.originalname).toLowerCase().replace(/[^.a-z0-9]/g, '');
    const base = path.basename(file.originalname, path.extname(file.originalname))
        .normalize('NFKD').replace(/[^a-z0-9-]/gi, '-').replace(/-+/g, '-').slice(0, 36) || 'upload';
    return `${base}-${randomUUID()}${ext}`;
}

export async function uploadProductFile(file) {
    const fileName = safeFileName(file);
    const { error } = await supabase.storage.from(PRODUCT_BUCKET).upload(fileName, file.buffer, {
        contentType: file.mimetype,
        cacheControl: '31536000',
        upsert: false,
    });
    throwSupabaseError(error, 'Upload product media to Supabase Storage');
    return supabase.storage.from(PRODUCT_BUCKET).getPublicUrl(fileName).data.publicUrl;
}

export async function uploadOrderProof(file) {
    const fileName = safeFileName(file);
    const { error } = await supabase.storage.from(PROOF_BUCKET).upload(fileName, file.buffer, {
        contentType: file.mimetype,
        cacheControl: '3600',
        upsert: false,
    });
    throwSupabaseError(error, 'Upload order proof to Supabase Storage');
    return fileName;
}

export async function getOrderProofUrl(fileName) {
    if (!fileName) return null;
    const { data, error } = await supabase.storage.from(PROOF_BUCKET).createSignedUrl(fileName, 300);
    throwSupabaseError(error, 'Create private order proof URL');
    return data.signedUrl;
}
