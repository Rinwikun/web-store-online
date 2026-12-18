import { PATHS } from '../constants/pathserver.js';
import { eventBus } from '../core/event-bus.js';
import { EVENTS } from '../core/events.js';

const BASE = `${PATHS.API_BASE_URL}/admin/orders`;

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

export const OrderService = {
    /** GET /api/admin/orders — returns { orders, stats, pagination } */
    async getAll(params = {}) {
        const res = await fetch(`${BASE}${buildQueryString(params)}`, {
            method: 'GET',
            credentials: 'include',
            headers: { Accept: 'application/json' },
        });
        const payload = await handleResponse(res);
        return payload.data;
    },

    /** GET /api/admin/orders/:id */
    async getById(id) {
        const res = await fetch(`${BASE}/${id}`, {
            method: 'GET',
            credentials: 'include',
            headers: { Accept: 'application/json' },
        });
        const payload = await handleResponse(res);
        return payload.data;
    },

    /** PUT /api/admin/orders/:id/status */
    async updateStatus(id, data) {
        const res = await fetch(`${BASE}/${id}/status`, req('PUT', data));
        const result = await handleResponse(res);
        eventBus.emit(EVENTS.ORDER_UPDATED, result.data);
        if (data.orderStatus) {
            eventBus.emit(EVENTS.ORDER_STATUS_CHANGED, { id, status: data.orderStatus });
        }
        return result;
    },

    /** PUT /api/admin/orders/:id/confirm-received */
    async confirmReceived(id, data = {}) {
        const res = await fetch(`${BASE}/${id}/confirm-received`, req('PUT', data));
        const result = await handleResponse(res);
        eventBus.emit(EVENTS.ORDER_UPDATED, result.data);
        eventBus.emit(EVENTS.ORDER_STATUS_CHANGED, { id, status: 'COMPLETED' });
        return result;
    },
};
