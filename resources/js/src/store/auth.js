import { create } from 'zustand';
import axios from "@/services/axios";
import axiosp from "@/services/axiosp";

export const useAuthStore = create((set, get) => ({

    user: null,
    roles: [],
    permissions: [],
    loading: true,

    fetchUser: async () => {
        try {
            const res = await axiosp.get('/user');
            if (res.data?.code !== 200 || !res.data?.data) {
                throw new Error('Unauthenticated');
            }
            const userData = res.data.data;
            set({
                user: userData,
                roles: userData.roles || [],
                permissions: userData.permissions || [],
                loading: false,
            });
        }
        catch {
            set({
                user: null,
                roles: [],
                permissions: [],
                loading: false,
            });
        }
    },

    login: async (credentials) => {
        const res = await axios.post('/login', credentials);
        await get().fetchUser();
        return res;
    },

    sendOtp: async (phone) => {
        return await axios.post('/send-otp', { phone });
    },

    verifyOtp: async (payload) => {
        const res = await axios.post('/verify-otp', payload);
        await get().fetchUser();
        return res;
    },

    logout: async () => {
        try {
            await axiosp.post('logout');
        } catch {
            // Still clear client state even if the request fails (network/CSRF).
        } finally {
            set({
                user: null,
                roles: [],
                permissions: [],
                loading: false,
            });
        }
        try {
            await axios.get('/sanctum/csrf-cookie');
        } catch {
            // Non-blocking: refresh CSRF for next login.
        }
    },
    
    setLoading: (val) => set({ loading: val }),
}));