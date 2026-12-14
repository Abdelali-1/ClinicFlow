
import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || '/api',
});

let cacheBuster = 0;

api.interceptors.request.use((cfg) => {
    const token = localStorage.getItem('token');

    if (token) {
        cfg.headers.Authorization = `Bearer ${token}`;
    }

    if (cfg.method?.toLowerCase() === 'get') {
        cfg.params = {
            ...(cfg.params || {}),
            _ts: Date.now() * 1000 + (cacheBuster++ % 1000),
        };
        cfg.headers['Cache-Control'] = 'no-cache, no-store, must-revalidate';
        cfg.headers.Pragma = 'no-cache';
        cfg.headers.Expires = '0';
    }

    return cfg;
});

api.interceptors.response.use(
    (response) => response,
    (err) => {
        if (
            err.response?.status === 401 &&
            !err.config?.url?.includes('/auth/login')
        ) {
            localStorage.removeItem('token');
            window.location.href = '/login';
        }

        return Promise.reject(err);
    }
);

export const errMsg = (e) =>
    e.response?.data?.details?.map(
        (d) => `${d.field}: ${d.message}`
    ).join(' | ') ||
    e.response?.data?.message ||
    'Something went wrong';

export default api;
