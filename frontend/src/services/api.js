import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:3000/api';

// instance partagée : utilise API_BASE + chemin des endpoints (ex: /auth/change-password)
const api = axios.create({
    baseURL: API_BASE,
    withCredentials: true, // si vous utilisez des cookies/session
    headers: { 'Content-Type': 'application/json' }
});

export default api;