import { useAuthStore } from "@/store/auth.store";
import axios from "axios";

export const authAxiosInstance = axios.create({
    baseURL: import.meta.env.VITE_BASE_SERVICE_URL + '/api/auth',
    headers: {
        'Content-Type': 'application/json',
    },
});

export const protectedAxiosInstance = axios.create({
    baseURL: import.meta.env.VITE_BASE_SERVICE_URL + '/api',
    headers: {
        'Content-Type': 'application/json',
    },
});

protectedAxiosInstance.interceptors.request.use(
    (config) => {
        const { accessToken } = useAuthStore.getState();

        if (accessToken) {
            config.headers.Authorization = `Bearer ${accessToken}`;
        }

        return config;
    },
    (error) => Promise.reject(error)
);

protectedAxiosInstance.interceptors.response.use(
    (res) => res,
    (error) => {
        if (error.response?.status === 401) {
            useAuthStore.getState().clearAuth();
            window.location.href = "/login";
        }
        return Promise.reject(error);
    }
);
