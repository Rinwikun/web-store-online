import { PATHS } from '../constants/pathserver.js';

/**
 * Builds a query string from a parameters object.
 * Ignores undefined, null, or empty string values.
 * 
 * @param {Object} params 
 * @returns {string} Formatted query string
 */
const buildQueryString = (params) => {
    if (!params) return '';
    const query = new URLSearchParams(
        Object.entries(params).filter(([_, v]) => v !== undefined && v !== null && v !== '')
    );
    const queryString = query.toString();
    return queryString ? `?${queryString}` : '';
};

/**
 * Standardizes API error handling and JSON parsing.
 * 
 * @param {Response} response Fetch API Response object
 * @returns {Promise<Object>} The parsed JSON payload
 * @throws {Error} Descriptive error for UI controllers
 */
const handleResponse = async (response) => {
    let payload;
    try {
        payload = await response.json();
    } catch (e) {
        throw new Error('Failed to parse server response as JSON.');
    }

    if (!response.ok) {
        const errorMessage = payload?.message || payload?.errors?.join(', ') || `HTTP Error: ${response.status} ${response.statusText}`;
        const error = new Error(errorMessage);
        error.status = response.status;
        error.code = payload?.code;
        error.payload = payload;
        throw error;
    }

    return payload;
};

/**
 * Formats relative image paths into absolute backend URLs.
 * 
 * @param {string} imagePath 
 * @returns {string|null} Absolute URL
 */
const resolveImageUrl = (imagePath) => {
    if (!imagePath) return null;
    if (imagePath.startsWith('http')) return imagePath;

    const cleanBaseUrl = PATHS.IMAGE_BASE_URL.replace(/\/$/, '');
    const cleanPath = imagePath.replace(/^\//, '');
    // Multer stores files as "uploads/products/..." while IMAGE_BASE_URL
    // already ends in "/uploads". Do not create "/uploads/uploads/...".
    if (cleanPath.startsWith('uploads/')) {
        return `${cleanBaseUrl.replace(/\/uploads$/, '')}/${cleanPath}`;
    }
    return `${cleanBaseUrl}/${cleanPath}`;
};

const normalizeProductMedia = (product = {}) => ({
    ...product,
    // The thumbnail is the one canonical public preview. `image` remains an
    // alias for older table components that still expect that property.
    thumbnail: resolveImageUrl(product.thumbnail || product.image),
    image: resolveImageUrl(product.thumbnail || product.image),
    gallery: Array.isArray(product.gallery)
        ? product.gallery.map((item) => ({
            ...(item && typeof item === "object" ? item : {}),
            imageUrl: resolveImageUrl(item?.imageUrl || item)
        }))
        : [],
    videoUrl: resolveImageUrl(product.videoUrl)
});

/**
 * ProductService encapsulates all Master Data REST API operations.
 */
export const ProductService = {
    /**
     * Fetch multiple products with filtering and pagination.
     * @param {Object} params - { search, category, sort, page, limit }
     */
    async getAll(params = {}) {
        const endpoint = `${PATHS.API_BASE_URL}/admin/master-products${buildQueryString(params)}`;
        const response = await fetch(endpoint, {
            method: 'GET',
            credentials: 'include',
            headers: {
                'Accept': 'application/json'
            }
        });

        const result = await handleResponse(response);

        if (result.success && Array.isArray(result.data)) {
            result.data = result.data.map(normalizeProductMedia);
        }

        return result;
    },

    /**
     * Fetch a specific product by ID.
     * @param {string} id 
     */
    async getById(id) {
        const endpoint = `${PATHS.API_BASE_URL}/admin/master-products/${id}`;
        const response = await fetch(endpoint, {
            method: 'GET',
            credentials: 'include',
            headers: {
                'Accept': 'application/json'
            }
        });

        const result = await handleResponse(response);

        if (result.success && result.data) {
            result.data = normalizeProductMedia(result.data);
        }

        return result;
    },

    /**
     * Create a new product.
     * Supports multipart/form-data via FormData or standard JSON.
     * @param {Object|FormData} productData 
     */
    async create(productData) {
        const endpoint = `${PATHS.API_BASE_URL}/admin/master-products`;
        const isFormData = productData instanceof FormData;

        const headers = { 'Accept': 'application/json' };
        if (!isFormData) headers['Content-Type'] = 'application/json';

        const response = await fetch(endpoint, {
            method: 'POST',
            credentials: 'include',
            headers,
            body: isFormData ? productData : JSON.stringify(productData)
        });

        return handleResponse(response);
    },

    /**
     * Update an existing product.
     * @param {string} id 
     * @param {Object|FormData} productData 
     */
    async update(id, productData) {
        const endpoint = `${PATHS.API_BASE_URL}/admin/master-products/${id}`;
        const isFormData = productData instanceof FormData;

        const headers = { 'Accept': 'application/json' };
        if (!isFormData) headers['Content-Type'] = 'application/json';

        const response = await fetch(endpoint, {
            method: 'PUT',
            credentials: 'include',
            headers,
            body: isFormData ? productData : JSON.stringify(productData)
        });

        return handleResponse(response);
    },

    /**
     * Soft-delete a product.
     * @param {string} id
     */
    async remove(id) {
        const endpoint = `${PATHS.API_BASE_URL}/admin/master-products/${id}`;
        const response = await fetch(endpoint, {
            method: 'DELETE',
            credentials: 'include',
            headers: {
                'Accept': 'application/json'
            }
        });

        return handleResponse(response);
    },

    /**
     * Restore an archived or soft-deleted product.
     * @param {string} id
     */
    async restore(id) {
        const endpoint = `${PATHS.API_BASE_URL}/admin/master-products/${id}/restore`;
        const response = await fetch(endpoint, {
            method: 'PATCH',
            credentials: 'include',
            headers: {
                'Accept': 'application/json'
            }
        });

        return handleResponse(response);
    },

    /**
     * Archive a product.
     * @param {string} id 
     */
    async archive(id) {
        const endpoint = `${PATHS.API_BASE_URL}/admin/master-products/${id}/archive`;
        const response = await fetch(endpoint, {
            method: 'PATCH',
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            }
        });

        return handleResponse(response);
    },

    /**
     * Change a product's publication status (Draft / Publish / Archive).
     * Only PUBLISHED products are visible on the public storefront.
     * @param {string} id
     * @param {string} status - DRAFT | READY | PUBLISHED | ARCHIVED
     */
    async changeStatus(id, status) {
        const endpoint = `${PATHS.API_BASE_URL}/admin/master-products/${id}/status`;
        const response = await fetch(endpoint, {
            method: 'PATCH',
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify({ status })
        });

        return handleResponse(response);
    },

    /**
     * Check master products service health.
     */
    async getDatabaseHealth() {
        const endpoint = `${PATHS.API_BASE_URL}/admin/master-products/health`;
        const response = await fetch(endpoint, {
            method: 'GET',
            credentials: 'include',
            headers: {
                'Accept': 'application/json'
            }
        });

        return handleResponse(response);
    }
};
