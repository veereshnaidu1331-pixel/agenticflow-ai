import axios from 'axios';

const baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

const api = axios.create({
  baseURL: `${baseURL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

// Request interceptor: Inject Bearer JWT from localStorage
api.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('agentflow_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: Extract response data and handle auth errors
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const errorResponse = error.response?.data || {
      success: false,
      error: 'NETWORK_ERROR',
      message: error.message || 'Unable to communicate with the Agentflow API server.',
    };

    if (error.response?.status === 401 && typeof window !== 'undefined') {
      // If token expired, clear localStorage if not on login/register/landing page
      const path = window.location.pathname;
      if (path !== '/login' && path !== '/register' && path !== '/') {
        // localStorage.removeItem('agentflow_token');
        // window.location.href = '/login';
      }
    }

    return Promise.reject(errorResponse);
  }
);

export default api;
