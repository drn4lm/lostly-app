import axios from "axios"

// Use a Vite environment variable if provided, otherwise default to localhost
const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000"

const api = axios.create({
    baseURL: BASE_URL,
})

export default api
