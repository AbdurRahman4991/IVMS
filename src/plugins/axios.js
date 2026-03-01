import axios from 'axios';

const api = axios.create({
    // baseURL: 'http://119.148.28.174:92/api',
    // baseURL: 'http://cemmarket.amangroupbd.com:92/api',
    // baseURL: 'https://cemmarket.amangroupbd.com:92/api',
    // baseURL: 'http://192.168.2.217:90//api',
    baseURL: 'http://127.0.0.1:8000/api',
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    }
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    // ✅ Always attach Bearer token
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    // ✅ Add user details for every request (safe for all methods)
    if (user?.id) {
        // For POST, PUT, PATCH → add to body
        if (['post', 'put', 'patch'].includes(config.method)) {
            if (!config.data) config.data = {};
            config.data.user_id = user.id;
            config.data.user_email = user.email;
        }

        // For DELETE, GET → add to query params
        if (['get', 'delete'].includes(config.method)) {
            if (!config.params) config.params = {};
            config.params.user_id = user.id;
            config.params.user_email = user.email;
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
            console.warn("Session expired — logging out.");
            localStorage.clear();
            window.location.href = "/login";
        }
        return Promise.reject(err);
    }
);

export default api;
