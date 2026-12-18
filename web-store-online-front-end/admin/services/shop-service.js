import { PATHS } from '../constants/pathserver.js';

const BASE = `${PATHS.API_BASE_URL}/admin/shop-settings`;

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

export const ShopService = {
    /** GET /api/admin/shop-settings */
    async get() {
        const res = await fetch(BASE, {
            method: 'GET',
            credentials: 'include',
            headers: { Accept: 'application/json' },
        });
        const payload = await handleResponse(res);
        return payload.data;
    },

    /** PUT /api/admin/shop-settings */
    async update(data) {
        const res = await fetch(BASE, req('PUT', data));
        return handleResponse(res);
    },
};
