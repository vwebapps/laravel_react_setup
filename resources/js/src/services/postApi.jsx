import axiosp from "./axiosp";
import { toast } from "sonner";

export const apiPost = async (
    url,
    body,
    {
        setLoading,
        errorMessage = "Something went wrong",
        showError = true,
        showSuccess = true,
        successMessage,
    } = {}
) => {
    try {
        setLoading?.(true);

        const response = await axiosp.post(url, body);

        if (response.data?.code === 200) {
            if (showSuccess) {
                toast.success(successMessage || response.data?.message || "Saved successfully");
            }
            return { ok: true, data: response.data.data };
        }

        if (showError) {
            toast.error(response.data?.message || "Something went wrong");
        }
        return { ok: false, errors: response.data?.data || null };
    } catch (error) {
        const message = error.response?.data?.message || error.message || "Something went wrong";
        const errors = error.response?.data?.data || null;

        if (showError) {
            toast.error(errorMessage, { description: message });
        }
        return { ok: false, errors };
    } finally {
        setLoading?.(false);
    }
};
