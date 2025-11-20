import axios from "axios"

const BASE_URL = import.meta.env.MODE = "http://localhost:5000"
const api = axios.create({
    baseURL: BASE_URL,
})

export default api
