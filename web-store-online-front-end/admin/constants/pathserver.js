/**
 * Application environment and API path constants.
 * Dynamically pointing to the Express backend.
 */
const API_ORIGIN = ['localhost', '127.0.0.1'].includes(window.location.hostname)
    ? `http://${window.location.hostname}:5000`
    : window.location.origin;

export const PATHS = {
    API_BASE_URL: `${API_ORIGIN}/api`,
    IMAGE_BASE_URL: `${API_ORIGIN}/uploads`
};
