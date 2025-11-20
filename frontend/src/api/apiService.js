import axios from 'axios';
import { tokenManager } from '../utils/tokenManager';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API_BASE = `${BACKEND_URL}/api`;

// Create axios instance
const api = axios.create({
  baseURL: BACKEND_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = tokenManager.getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      tokenManager.removeToken();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const apiService = {
  // Authentication
  login: async (employee_id, password) => {
    const response = await api.post('/auth/login', { employee_id, password });
    return response.data;
  },

  logout: async () => {
    const response = await api.post('/auth/logout');
    tokenManager.removeToken();
    return response.data;
  },

  // Chat
  sendMessage: async (message, thread_id = null) => {
    const payload = { message };
    if (thread_id) {
      payload.thread_id = thread_id;
    }
    const response = await api.post('/chat/message', payload);
    return response.data;
  },

  getSessions: async () => {
    const response = await api.get('/chat/sessions');
    return response.data;
  },

  // Tools
  getMyInfo: async () => {
    const response = await api.get('/tools/my-info');
    return response.data;
  },

  policyLookup: async (query) => {
    const response = await api.post('/tools/policy-lookup', { query });
    return response.data;
  },

  employeeLookup: async (employee_id) => {
    const response = await api.post('/tools/employee-lookup', { employee_id });
    return response.data;
  },

  // Health check
  healthCheck: async () => {
    const response = await api.get('/health');
    return response.data;
  },

  // WebSocket URL helper
  getWebSocketUrl: (thread_id) => {
    const wsProtocol = BACKEND_URL.startsWith('https') ? 'wss' : 'ws';
    const wsUrl = BACKEND_URL.replace(/^https?/, wsProtocol);
    return `${wsUrl}/chat/ws/${thread_id}`;
  },
};

export default apiService;
