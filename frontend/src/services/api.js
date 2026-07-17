import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
  timeout: 50000, // 50 seconds timeout to account for AI generation times
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;
