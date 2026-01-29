import type { AdminLoginData } from "@/types/auth.types";
import { authAxiosInstance, protectedAxiosInstance } from "./instance";
import axios from "axios";
import type { ApproveTutionCenter, CreateCenterPayload, EditTutionCenter, GetTutioCentersData, RejectTutionCenter } from "@/types/admin.types";

export const adminLogin = async (data: AdminLoginData) => {
    try {
        const response = await authAxiosInstance.post('/admin/login', data)
        return response.data;
    } catch (error) {
        if (axios.isAxiosError(error)) {
            throw new Error(error.response?.data.message || 'Login failed');
        } else {
            throw new Error('An unexpected error occurred');
        }
    }
};


export const getTutioCenters = async (data: GetTutioCentersData) => {
    try {
        const response = await protectedAxiosInstance.get('/admin/centers', {
            params: data
        })
        return response.data;
    } catch (error) {
        if (axios.isAxiosError(error)) {
            throw new Error(error.response?.data.message || 'Failed to fetch Tution centers');
        } else {
            throw new Error('An unexpected error occurred');
        }
    }
};

export const createTutionCenter = async (data: CreateCenterPayload) => {
    try {
        const response = await protectedAxiosInstance.post('/admin/centers/create', data)
        return response.data;
    } catch (error) {
        if (axios.isAxiosError(error)) {
            throw error.response?.data;
        }
        throw new Error("Unexpected error occurred");
    }
};

export const getTutionCenter = async (id: string) => {
    try {
        const response = await protectedAxiosInstance.get(`/admin/centers/${id}`)
        return response.data;
    } catch (error) {
        if (axios.isAxiosError(error)) {
            throw error.response?.data;
        }
        throw new Error("Unexpected error occurred");
    }
};

export const approveTutionCenter = async (id: string, data: ApproveTutionCenter) => {
    try {
        const response = await protectedAxiosInstance.post(`/admin/centers/${id}/approve`, data)
        return response.data;
    } catch (error) {
        if (axios.isAxiosError(error)) {
            throw error.response?.data;
        }
        throw new Error("Unexpected error occurred");
    }
};

export const rejectTutionCenter = async (id: string, data: RejectTutionCenter) => {
    try {
        const response = await protectedAxiosInstance.post(`/admin/centers/${id}/reject`, data)
        return response.data;
    } catch (error) {
        if (axios.isAxiosError(error)) {
            throw error.response?.data;
        }
        throw new Error("Unexpected error occurred");
    }
};

export const editTutionCenter = async (id: string, data: EditTutionCenter) => {
    try {
        const response = await protectedAxiosInstance.patch(`/admin/centers/${id}`, data)
        return response.data;
    } catch (error) {
        if (axios.isAxiosError(error)) {
            throw error.response?.data;
        }
        throw new Error("Unexpected error occurred");
    }
};

export const deleteTutionCenter = async (id: string) => {
    try {
        const response = await protectedAxiosInstance.delete(`/admin/centers/${id}`)
        return response.data;
    } catch (error) {
        if (axios.isAxiosError(error)) {
            throw error.response?.data;
        }
        throw new Error("Unexpected error occurred");
    }
};

export const generateTutionCenterUserId = async (center_name: string) => {
    try {
        const response = await protectedAxiosInstance.post(`/admin/generate-userid`, { center_name })
        return response.data;
    } catch (error) {
        if (axios.isAxiosError(error)) {
            throw error.response?.data;
        }
        throw new Error("Unexpected error occurred");
    }
};

export const generateTutionCenterPassword = async () => {
    try {
        const response = await protectedAxiosInstance.post(`/admin/generate-password`)
        return response.data;
    } catch (error) {
        if (axios.isAxiosError(error)) {
            throw error.response?.data;
        }
        throw new Error("Unexpected error occurred");
    }
};
