import axios from 'axios';

const api = axios.create({
    baseURL: 'https://cemmarket.amangroupbd.com:5086/api/v1',
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    }
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    const tokenType = localStorage.getItem('token_type') || 'Bearer';
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const companyIdStr = localStorage.getItem('companyId');

    // ✅ Always attach dynamic token type
    if (token) {
        config.headers.Authorization = `${tokenType} ${token}`;
    }

    // ✅ Normalize company ID (e.g. "1" → "01")
    let companyId = (companyIdStr && companyIdStr !== 'null' && companyIdStr !== 'undefined') ? companyIdStr : null;
    if (companyId && /^\d+$/.test(String(companyId)) && String(companyId).length === 1) {
        companyId = `0${companyId}`;
    }

    // ✅ Send companyId in header for ALL requests (backend uses this for multi-tenant filtering)
    if (companyId) {
        config.headers['X-Company-Id'] = String(companyId);
    }

    // ✅ Also add as query param for GET/DELETE (some ASP.NET endpoints read from query)
    if (companyId && ['get', 'delete'].includes(config.method)) {
        if (!config.params) config.params = {};
        config.params.companyId = companyId;
    }

    // ✅ Add to body for POST/PUT/PATCH (write operations need company context in body)
    if (companyId && ['post', 'put', 'patch'].includes(config.method)) {
        if (!config.data) config.data = {};
        if (typeof config.data === 'object') {
            config.data.companyId = companyId;
        }
    }

    return config;
});
// 🚫 Response interceptor: handle expired/invalid token
api.interceptors.response.use(
    (res) => res,
    (err) => {
        const status = err.response?.status;
        if ([401, 403].includes(status)) {
            console.error("[Axios] Session expired — clearing auth and redirecting to login.");
            
            // Targeted clearing instead of full localStorage.clear()
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            localStorage.removeItem('permissions');
            localStorage.removeItem('token_type');
            
            // Use window.location only if we are not already on the login page
            // to avoid infinite redirection loops.
            if (!window.location.pathname.includes('/login')) {
                window.location.href = "/login";
            }
        }
        return Promise.reject(err);
    }
);

export default api;
