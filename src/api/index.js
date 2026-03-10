import axios from 'axios';
import useAuthStore from '../store/authStore';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3002/api',
});

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) useAuthStore.getState().logout();
    return Promise.reject(err.response?.data || err);
  }
);

// Auth
export const register = async (data) => { const r = await api.post('/auth/register', data); return r.data.data; };
export const login = async (data) => { const r = await api.post('/auth/login', data); return r.data.data; };
export const getMe = async () => { const r = await api.get('/auth/me'); return r.data.data.user; };

// Markets
export const getMarkets = async (params) => { const r = await api.get('/markets', { params }); return r.data.data; };
export const getMarket = async (id) => { const r = await api.get(`/markets/${id}`); return r.data.data.market; };
export const createMarket = async (data) => { const r = await api.post('/markets', data); return r.data.data.market; };
export const placeBet = async (marketId, data) => { const r = await api.post(`/markets/${marketId}/bet`, data); return r.data.data; };
export const resolveMarket = async (marketId, outcome) => { const r = await api.post(`/markets/${marketId}/resolve`, { outcome }); return r.data.data; };

// Leaderboard
export const getLeaderboard = async () => { const r = await api.get('/leaderboard'); return r.data.data; };

export default api;
