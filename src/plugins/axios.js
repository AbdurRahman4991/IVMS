import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:5086/api/v1',
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    }
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    const tokenType = localStorage.getItem('token_type') || 'Bearer';
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    // ✅ Always attach dynamic token type
    if (token) {
        config.headers.Authorization = `${tokenType} ${token}`;
    }

    // ✅ Add user and company context for every request
    // ✅ Normalize company ID with leading zero if needed (e.g., "1" -> "01")
    let companyId = (companyIdStr && companyIdStr !== 'null' && companyIdStr !== 'undefined') ? companyIdStr : null;
    if (companyId && /^\d+$/.test(String(companyId)) && String(companyId).length === 1) {
        companyId = `0${companyId}`;
        console.warn(`[Axios] Padded companyId ${companyIdStr} to ${companyId}`);
    }

    if (user?.id || companyId) {
        // For POST, PUT, PATCH → add to body
        if (['post', 'put', 'patch'].includes(config.method)) {
            if (!config.data) config.data = {};
            if (user?.id) {
                config.data.user_id = user.id;
                config.data.user_email = user.email;
            }
            if (companyId) {
                config.data.companyId = companyId;
                config.data.s_CompanyCId = companyId;
            }
        }

        // For DELETE, GET → add to query params & headers
        if (['get', 'delete'].includes(config.method)) {
            if (!config.params) config.params = {};
            if (user?.id) {
                config.params.user_id = user.id;
                config.params.user_email = user.email;
            }
            if (companyId) {
                config.params.companyId = companyId;
                config.params.s_CompanyCId = companyId;
            }
        }
        
        // Add to headers as well for stateless backend support
        if (companyId) {
            config.headers['X-Company-Id'] = String(companyId);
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
