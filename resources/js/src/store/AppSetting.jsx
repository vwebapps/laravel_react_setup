import { create } from "zustand";
import axiosp from "@/services/axiosp";

export const DEFAULT_APP_SETTINGS = {
    site_name: "Organisation",
    site_logo: "",
    signature: "",
    email: "",
    site_tagline: "",
    tagline: "",
    address: "",
    website: "",
    primary_phone: "",
    secondary_phone: "",
    app_download_url: "",
    app_download_page_url: "",
};

function toImageUrl(path) {
    if (!path) return "";
    if (path.startsWith("http://") || path.startsWith("https://") || path.startsWith("/")) {
        return path;
    }
    return `/uploads/images/${path}`;
}

export function normalizeAppSettings(data = {}) {
    const tagline = data.site_tagline || data.tagline || "";

    return {
        site_name: data.site_name || DEFAULT_APP_SETTINGS.site_name,
        site_logo: toImageUrl(data.site_logo),
        signature: toImageUrl(data.signature),
        email: data.email || "",
        site_tagline: tagline,
        tagline,
        address: data.address || "",
        website: data.website || "",
        primary_phone: data.primary_phone || "",
        secondary_phone: data.secondary_phone || "",
        app_download_url: data.app_download_url || data.app_apk_download_url || "",
        app_download_page_url: data.app_download_page_url || data.app_apk_landing_url || "",
    };
}

/** @deprecated Use useAppSettingStore().fetchSettings() */
export const getAppSettingsFromCache = async () => {
    const response = await axiosp.get("get-app-settings-from-cache");
    return response.data;
};

export const useAppSettingStore = create((set, get) => ({
    settings: { ...DEFAULT_APP_SETTINGS },
    loading: false,
    loaded: false,
    error: null,

    fetchSettings: async (force = false) => {
        const state = get();

        if (state.loaded && !force) {
            return state.settings;
        }

        if (state.loading) {
            return new Promise((resolve) => {
                const interval = setInterval(() => {
                    const current = get();
                    if (!current.loading) {
                        clearInterval(interval);
                        resolve(current.settings);
                    }
                }, 50);
            });
        }

        set({ loading: true, error: null });

        try {
            const response = await axiosp.get("get-app-settings-from-cache");

            if (response.data?.code === 200) {
                const settings = normalizeAppSettings(response.data.data);
                set({ settings, loaded: true, loading: false, error: null });
                return settings;
            }

            throw new Error(response.data?.message || "Failed to load app settings");
        } catch (error) {
            console.error("Failed to fetch app settings:", error);
            set({
                loading: false,
                error: error?.message || "Failed to load app settings",
            });
            return get().settings;
        }
    },

    resetSettings: () => {
        set({
            settings: { ...DEFAULT_APP_SETTINGS },
            loaded: false,
            loading: false,
            error: null,
        });
    },
}));
