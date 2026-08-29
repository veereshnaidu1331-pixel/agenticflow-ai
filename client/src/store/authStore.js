import { create } from 'zustand';
import api from '../services/api';
import { getSocket } from '../services/socket';

export const useAuthStore = create((set, get) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,

  initAuth: async () => {
    if (typeof window === 'undefined') {
      set({ isLoading: false });
      return;
    }

    const token = localStorage.getItem('agentflow_token');
    const userStr = localStorage.getItem('agentflow_user');

    if (!token) {
      set({ user: null, token: null, isAuthenticated: false, isLoading: false });
      return;
    }

    let initialUser = null;
    try {
      if (userStr) initialUser = JSON.parse(userStr);
    } catch (e) {}

    set({ token, user: initialUser, isAuthenticated: true, isLoading: false });

    // Verify token validity by calling /auth/me
    try {
      const response = await api.get('/auth/me');
      if (response.success && response.data) {
        localStorage.setItem('agentflow_user', JSON.stringify(response.data));
        set({ user: response.data, isAuthenticated: true });

        // Connect socket user room
        const socket = getSocket();
        if (socket && response.data.id) {
          socket.emit('join:user', response.data.id);
        }
      }
    } catch (err) {
      console.warn('[AuthStore] Session verification failed, re-authenticating...');
      // If token invalid, logout
      if (err?.error === 'AUTH_TOKEN_INVALID' || err?.error === 'AUTH_USER_NOT_FOUND') {
        get().logout();
      }
    }
  },

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.post('/auth/login', { email, password });
      const { token, user } = response.data;

      localStorage.setItem('agentflow_token', token);
      localStorage.setItem('agentflow_user', JSON.stringify(user));

      set({ token, user, isAuthenticated: true, isLoading: false, error: null });

      const socket = getSocket();
      if (socket && user.id) {
        socket.emit('join:user', user.id);
      }

      return { success: true, user };
    } catch (err) {
      const errorMsg = err.message || 'Login failed. Please check your credentials.';
      set({ isLoading: false, error: errorMsg });
      throw new Error(errorMsg);
    }
  },

  register: async (name, email, password, role = 'operator') => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.post('/auth/register', { name, email, password, role });
      const { token, user } = response.data;

      localStorage.setItem('agentflow_token', token);
      localStorage.setItem('agentflow_user', JSON.stringify(user));

      set({ token, user, isAuthenticated: true, isLoading: false, error: null });

      const socket = getSocket();
      if (socket && user.id) {
        socket.emit('join:user', user.id);
      }

      return { success: true, user };
    } catch (err) {
      const errorMsg = err.message || 'Registration failed. Please try again.';
      set({ isLoading: false, error: errorMsg });
      throw new Error(errorMsg);
    }
  },

  logout: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('agentflow_token');
      localStorage.removeItem('agentflow_user');
    }
    set({ user: null, token: null, isAuthenticated: false, error: null });
  },

  clearError: () => set({ error: null }),
}));
