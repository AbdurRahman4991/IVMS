import axios from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5086/api/v1',
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    }
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    const tokenType = localStorage.getItem('token_type') || 'Bearer';
    const companyIdStr = localStorage.getItem('companyId');

    // ✅ Attach Auth Header
    if (token) {
        config.headers.Authorization = `${tokenType} ${token}`;
    }

    // ✅ Normalize company ID
    let companyId = (companyIdStr && companyIdStr !== 'null' && companyIdStr !== 'undefined') ? companyIdStr : null;
    if (companyId && /^\d+$/.test(String(companyId)) && String(companyId).length === 1) {
        companyId = `0${companyId}`;
    }

    // ✅ Send X-Company-Id Header
    if (companyId) {
        config.headers['X-Company-Id'] = String(companyId);
    }

    // ✅ Query Param injection for GET/DELETE
    if (companyId && ['get', 'delete'].includes(config.method)) {
        if (!config.params) config.params = {};
        config.params.companyId = companyId;
    }

    // ✅ Body injection for POST/PUT/PATCH
    // ⚠️ CRITICAL: SKIP for switch-company requests to allow target ID to pass through.
    if (companyId && ['post', 'put', 'patch'].includes(config.method) && !config.url.includes('switch-company')) {
        if (!config.data) config.data = {};
        if (typeof config.data === 'object') {
            config.data.companyId = companyId;
        }
    }

    return config;
});

api.interceptors.response.use(
    (res) => res,
    (err) => {
        const status = err.response?.status;
        if ([401, 403].includes(status)) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            localStorage.removeItem('permissions');
            if (!window.location.pathname.includes('/login')) {
                window.location.href = "/login";
            }
        }
        return Promise.reject(err);
    }
);

export default api;
