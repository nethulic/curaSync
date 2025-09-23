// frontend/src/services/api.js
import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5000/api", // your backend base path
  withCredentials: true,                 // ✅ send/receive httpOnly cookies
});

export default api;
