import { create } from 'zustand';
import { User } from '../../../shared/types';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  login: (token: string, user: User) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: JSON.parse(localStorage.getItem('legalizes_user') || 'null'),
  token: localStorage.getItem('legalizes_token'),
  isAuthenticated: !!localStorage.getItem('legalizes_token'),
  isLoading: false,
  setUser: (user) => set({ user }),
  setToken: (token) => set({ token, isAuthenticated: !!token }),
  login: (token, user) => {
    localStorage.setItem('legalizes_token', token);
    localStorage.setItem('legalizes_user', JSON.stringify(user));
    set({ token, user, isAuthenticated: true });
  },
  logout: () => {
    localStorage.removeItem('legalizes_token');
    localStorage.removeItem('legalizes_user');
    set({ token: null, user: null, isAuthenticated: false });
  },
}));
