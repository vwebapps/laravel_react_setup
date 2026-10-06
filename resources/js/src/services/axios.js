import axios from "axios";

const axiosInstance = axios.create({
    baseURL: window.auth.apiUrl,
    withCredentials: true,
    withXSRFToken: true,
});

axiosInstance.get("/sanctum/csrf-cookie");

export default axiosInstance;
