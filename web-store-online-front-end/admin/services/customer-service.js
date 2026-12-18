import { PATHS } from '../constants/pathserver.js';
import { eventBus } from '../core/event-bus.js';
import { EVENTS } from '../core/events.js';

const BASE = `${PATHS.API_BASE_URL}/admin/customers`;

const buildQueryString = (params) => {
    if (!params) return '';
    const query = new URLSearchParams(
        Object.entries(params).filter(([_, v]) => v !== undefined && v !== null && v !== '')
    );
    const queryString = query.toString();
    return queryString ? `?${queryString}` : '';
};

const handleResponse = async (res) => {
    let payload;
    try { payload = await res.json(); } catch { throw new Error('Gagal membaca respons server.'); }
    if (!res.ok) throw new Error(payload?.message || `HTTP ${res.status}`);
    return payload;
};

const getAuthHeader = () => {
    try {
        const raw = localStorage.getItem("adminData") || sessionStorage.getItem("adminData");
        if (!raw) return {};
        const parsed = JSON.parse(raw);
        return parsed?.token ? { Authorization: `Bearer ${parsed.token}` } : {};
    } catch {
        return {};
    }
};

const req = (method, body) => ({
    method,
    credentials: 'include',
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        ...getAuthHeader()
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
});

export const CustomerService = {
    /** GET /api/admin/customers — returns { customers, stats, pagination } */
    async getAll(params = {}) {
        const res = await fetch(`${BASE}${buildQueryString(params)}`, {
            method: 'GET',
            credentials: 'include',
            headers: { Accept: 'application/json', ...getAuthHeader() },
        });
        const payload = await handleResponse(res);
        return payload.data;
    },

    /** GET /api/admin/customers/:id */
    async getById(id) {
        const res = await fetch(`${BASE}/${id}`, {
            method: 'GET',
            credentials: 'include',
            headers: { Accept: 'application/json', ...getAuthHeader() },
        });
        const payload = await handleResponse(res);
        return payload.data;
    },

    /** POST /api/admin/customers */
    async create(data) {
        const res = await fetch(BASE, req('POST', data));
        const result = await handleResponse(res);
        eventBus.emit(EVENTS.USER_CREATED, result.data);
        return result;
    },

    /** GET /api/admin/customers/:id/orders */
    async getOrders(id) {
        const res = await fetch(`${BASE}/${id}/orders`, {
            method: 'GET',
            credentials: 'include',
            headers: { Accept: 'application/json', ...getAuthHeader() },
        });
        const payload = await handleResponse(res);
        return payload.data;
    },
};
