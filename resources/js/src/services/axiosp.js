import axios from "axios";

const axiosPrivate = axios.create({
    baseURL: window.auth.apiUrl + "/api/admin",
    withCredentials: true,
    withXSRFToken: true,
});

export default axiosPrivate;
