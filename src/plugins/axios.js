import axios from 'axios';

const resolveBaseURL = () => {
    const configuredUrl = import.meta.env.VITE_API_BASE_URL;
    if (configuredUrl) return configuredUrl;

    if (import.meta.env.DEV) {
        return 'http://localhost:5086/api/v1';
    }

    return '/api/v1';
};

const api = axios.create({
    baseURL: 'http://192.168.20.66:5086/api/v1',
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    }
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    const tokenType = localStorage.getItem('token_type') || 'Bearer';
    const companyIdStr = localStorage.getItem('companyId');
    const skipCompanyContext = config.skipCompanyContext === true;

    // ✅ Attach Auth Header
    if (token) {
        config.headers.Authorization = `${tokenType} ${token}`;
    }

    // ✅ Normalize company ID
    let companyId = (companyIdStr && companyIdStr !== 'null' && companyIdStr !== 'undefined') ? companyIdStr : null;
    if (companyId && /^\d+$/.test(String(companyId))) {
        companyId = String(Number(companyId));
    }

    // ✅ Send X-Company-Id Header
    if (companyId && !skipCompanyContext) {
        config.headers['X-Company-Id'] = String(companyId);
    }

    // ✅ Query Param injection for GET/DELETE
    if (companyId && ['get', 'delete'].includes(config.method) && !skipCompanyContext) {
        if (!config.params) config.params = {};
        config.params.CompanyId = companyId;
    }

    // ✅ Body injection for POST/PUT/PATCH
    // ⚠️ CRITICAL: SKIP for switch-company requests to allow target ID to pass through.
    const skipBodyCompanyIdRoutes = ['switch-company', 'inv-mrrs', 'inv-ware-house-types', 'hrm-departments', 'reports/run', 'reports/export-excel', 'reports/export-pdf'];
    const shouldSkipBodyCompanyId = skipBodyCompanyIdRoutes.some((route) => config.url?.includes(route));

    if (companyId && ['post', 'put', 'patch'].includes(config.method) && !shouldSkipBodyCompanyId && !skipCompanyContext) {
        if (!config.data) config.data = {};
        if (typeof config.data === 'object') {
            config.data.CompanyId = companyId;
        }
    }

    return config;
});

api.interceptors.response.use(
    (res) => res,
    (err) => {
        const status = err.response?.status;
        const suppressAuthRedirect = err.config?.suppressAuthRedirect === true;
        const method = err.config?.method?.toUpperCase();
        const requestUrl = `${err.config?.baseURL || ''}/${err.config?.url || ''}`.replace(/([^:]\/)\/+/g, '$1');

        console.error('[API Error]', {
            method,
            url: requestUrl,
            status,
            params: err.config?.params,
            payload: err.config?.data,
            response: err.response?.data,
            message: err.message,
        });

        if ([401, 403].includes(status) && !suppressAuthRedirect) {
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
