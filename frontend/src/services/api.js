import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

// Request Interceptor: Attach JWT Token if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('health_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Handle auth expiration
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Clear token if expired or unauthorized
      if (localStorage.getItem('health_token')) {
        localStorage.removeItem('health_token');
        localStorage.removeItem('health_user');
        window.dispatchEvent(new Event('auth:unauthorized'));
      }
    }
    return Promise.reject(error);
  }
);

// Auth Services
export const authService = {
  login: async (credentials) => {
    const res = await api.post('/auth/login', credentials);
    return res.data;
  },
  register: async (userData) => {
    const res = await api.post('/auth/register', userData);
    return res.data;
  },
  getMe: async () => {
    const res = await api.get('/auth/me');
    return res.data;
  },
  updateProfile: async (data) => {
    const res = await api.put('/auth/profile', data);
    return res.data;
  },
};

// Health Records & Analysis Services
export const healthService = {
  createRecord: async (recordData) => {
    const res = await api.post('/health-records', recordData);
    return res.data;
  },
  getRecords: async () => {
    const res = await api.get('/health-records');
    return res.data;
  },
  getRecord: async (id) => {
    const res = await api.get(`/health-records/${id}`);
    return res.data;
  },
  deleteRecord: async (id) => {
    const res = await api.delete(`/health-records/${id}`);
    return res.data;
  },
  getAnalysis: async (id) => {
    const res = await api.get(`/health-records/${id}/analysis`);
    return res.data;
  },
  rerunAnalysis: async (id) => {
    const res = await api.post(`/health-records/${id}/analyze`);
    return res.data;
  },
  getTrends: async () => {
    const res = await api.get('/health-trends');
    return res.data;
  },
  downloadPdfReport: async (recordId) => {
    const res = await api.get(`/health-report/${recordId}`, {
      responseType: 'blob',
    });
    return res.data;
  },
  getPdfReportUrl: (recordId) => {
    const token = localStorage.getItem('health_token');
    return `${API_BASE_URL}/health-report/${recordId}?token=${token}`;
  },
};

// Admin Services
export const adminService = {
  getStats: async () => {
    const res = await api.get('/admin/statistics');
    return res.data;
  },
  getUsers: async () => {
    const res = await api.get('/admin/users');
    return res.data;
  },
  getRecords: async () => {
    const res = await api.get('/admin/records');
    return res.data;
  },
};

export default api;
