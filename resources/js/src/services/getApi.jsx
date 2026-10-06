import axiosp from "./axiosp";
import { toast } from "sonner";

export const apiGet = async (url, {setLoading, errorMessage = "Something went wrong",showError = true,} = {}) => {
    try {
        setLoading?.(true);

        const response = await axiosp.get(url);

        if (response.data?.code === 200) {
            return response.data.data;
        }

        if (showError) {
            toast.error(response.data?.message || "Something went wrong");
        }
        return null;
    } 
    catch (error) {
        const message = error.response?.data?.message || error.message || "Something went wrong";
        if (showError) {
            toast.error(errorMessage, {
                description: message,
            });
        }
        return null;
    } 
    finally {
        setLoading?.(false);
    }
};