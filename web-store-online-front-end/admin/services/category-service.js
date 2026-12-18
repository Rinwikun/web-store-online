import { PATHS } from '../constants/pathserver.js';
import { eventBus } from '../core/event-bus.js';
import { EVENTS } from '../core/events.js';

const BASE = `${PATHS.API_BASE_URL}/admin/categories`;

const handleResponse = async (res) => {
    let payload;
    try { payload = await res.json(); } catch { throw new Error("Gagal membaca respons server."); }
    if (!res.ok) throw new Error(payload?.message || `HTTP ${res.status}`);
    return payload;
};

const req = (method, body) => ({
    method,
    credentials: "include",
    headers: { "Content-Type": "application/json", "Accept": "application/json" },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
});

export const CategoryService = {
    /** GET /api/admin/categories */
    async getAll() {
        const res = await fetch(BASE, { method: "GET", credentials: "include", headers: { Accept: "application/json" } });
        const payload = await handleResponse(res);
        return Array.isArray(payload.data) ? payload.data : [];
    },

    /** GET /api/admin/categories/:id */
    async getById(id) {
        const res = await fetch(`${BASE}/${id}`, { method: "GET", credentials: "include", headers: { Accept: "application/json" } });
        const payload = await handleResponse(res);
        return payload.data;
    },

    /** POST /api/admin/categories */
    async create(data) {
        const res = await fetch(BASE, req("POST", data));
        const result = await handleResponse(res);
        eventBus.emit(EVENTS.CATEGORY_CREATED, result.data);
        return result;
    },

    /** PUT /api/admin/categories/:id */
    async update(id, data) {
        const res = await fetch(`${BASE}/${id}`, req("PUT", data));
        const result = await handleResponse(res);
        eventBus.emit(EVENTS.CATEGORY_UPDATED, result.data);
        return result;
    },

    /** DELETE /api/admin/categories/:id */
    async remove(id) {
        const res = await fetch(`${BASE}/${id}`, req("DELETE"));
        const result = await handleResponse(res);
        eventBus.emit(EVENTS.CATEGORY_DELETED, { id });
        return result;
    },

    // Keep legacy cache-clear for masterdata compatibility
    clearCache() {},
};
