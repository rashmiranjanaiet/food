import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User, AuthState } from '@/types';
import Cookies from 'js-cookie';
import { authApi } from '@/lib/api';

interface AuthResponse {
  user: User;
  token: string;
}

export const useAuthStore = create<AuthState & {
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      login: async (email: string, password: string) => {
        set({ isLoading: true, error: null });
        try {
          const response = await authApi.login<AuthResponse>({ email, password });
          if (response.success && response.data) {
            const { user, token } = response.data;
            Cookies.set('token', token, { expires: 7 });
            Cookies.set('user', JSON.stringify(user), { expires: 7 });
            set({
              user,
              token,
              isAuthenticated: true,
              isLoading: false,
            });
          } else {
            set({
              error: response.message,
              isLoading: false,
            });
          }
        } catch (error: any) {
          set({
            error: error.message || 'Login failed',
            isLoading: false,
          });
        }
      },

      logout: () => {
        Cookies.remove('token');
        Cookies.remove('user');
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          error: null,
        });
      },

      setUser: (user) => {
        set({ user, isAuthenticated: !!user });
        if (user) {
          Cookies.set('user', JSON.stringify(user), { expires: 7 });
        }
      },

      setToken: (token) => {
        set({ token });
        if (token) {
          Cookies.set('token', token, { expires: 7 });
        }
      },

      setLoading: (isLoading) => set({ isLoading }),

      setError: (error) => set({ error }),
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
