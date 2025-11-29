// API Configuration
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001';

export const API_ENDPOINTS = {
    // Auth endpoints
    AUTH: {
        REGISTER: `${API_BASE_URL}/api/auth/register`,
        LOGIN: `${API_BASE_URL}/api/auth/login`,
        ME: `${API_BASE_URL}/api/auth/me`,
        LOGOUT: `${API_BASE_URL}/api/auth/logout`,
    },
    // User endpoints
    USERS: {
        LIST: `${API_BASE_URL}/api/users`,
        BY_ID: (id) => `${API_BASE_URL}/api/users/${id}`,
    },
    // Products endpoints
    PRODUCTS: {
        LIST: `${API_BASE_URL}/api/products`,
        BY_ID: (id) => `${API_BASE_URL}/api/products/${id}`,
    },
    // Cart endpoints
    CART: {
        GET: () => `${API_BASE_URL}/api/cart`,
        LIST: `${API_BASE_URL}/api/cart`,
        ADD: `${API_BASE_URL}/api/cart`,
        UPDATE: (id) => `${API_BASE_URL}/api/cart/${id}`,
        DELETE: (id) => `${API_BASE_URL}/api/cart/${id}`,
    },
    // Orders endpoints
    ORDERS: {
        CREATE: `${API_BASE_URL}/api/orders`,
        LIST: `${API_BASE_URL}/api/orders`,
        BY_ID: (id) => `${API_BASE_URL}/api/orders/${id}`,
        UPDATE_STATUS: (id) => `${API_BASE_URL}/api/orders/${id}/status`,
    },
    // Reviews endpoints
    REVIEWS: {
        CREATE: `${API_BASE_URL}/api/reviews`,
        BY_PRODUCT: (id) => `${API_BASE_URL}/api/reviews/product/${id}`,
        PENDING: `${API_BASE_URL}/api/reviews/pending`,
        ALL: `${API_BASE_URL}/api/reviews/admin`,
        APPROVE: (id) => `${API_BASE_URL}/api/reviews/${id}/approve`,
        REJECT: (id) => `${API_BASE_URL}/api/reviews/${id}/reject`,
    },
    // Health check
    HEALTH: `${API_BASE_URL}/health`,
};

export default API_BASE_URL;

