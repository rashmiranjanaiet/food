import axios, { AxiosInstance, AxiosError, AxiosResponse } from 'axios';
import { ApiResponse } from '@/types';
import Cookies from 'js-cookie';

function normalizeApiUrl(url?: string): string {
  const fallback = 'http://localhost:5000/api';
  const value = (url || fallback).trim().replace(/\/+$/, '');

  return value.endsWith('/api') ? value : `${value}/api`;
}

const API_BASE_URL = normalizeApiUrl(process.env.NEXT_PUBLIC_API_URL);

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor
    this.client.interceptors.request.use(
      (config) => {
        const token = Cookies.get('token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor
    this.client.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        if (error.response?.status === 401) {
          // Handle unauthorized
          Cookies.remove('token');
          Cookies.remove('user');
          if (typeof window !== 'undefined') {
            window.location.href = '/login';
          }
        }
        return Promise.reject(error);
      }
    );
  }

  /**
   * GET request
   */
  async get<T>(
    endpoint: string,
    config?: any
  ): Promise<ApiResponse<T>> {
    try {
      const response: AxiosResponse<ApiResponse<T>> = await this.client.get(
        endpoint,
        config
      );
      return response.data;
    } catch (error) {
      return this.handleError(error);
    }
  }

  /**
   * POST request
   */
  async post<T>(
    endpoint: string,
    data?: any,
    config?: any
  ): Promise<ApiResponse<T>> {
    try {
      const response: AxiosResponse<ApiResponse<T>> = await this.client.post(
        endpoint,
        data,
        config
      );
      return response.data;
    } catch (error) {
      return this.handleError(error);
    }
  }

  /**
   * PUT request
   */
  async put<T>(
    endpoint: string,
    data?: any,
    config?: any
  ): Promise<ApiResponse<T>> {
    try {
      const response: AxiosResponse<ApiResponse<T>> = await this.client.put(
        endpoint,
        data,
        config
      );
      return response.data;
    } catch (error) {
      return this.handleError(error);
    }
  }

  /**
   * PATCH request
   */
  async patch<T>(
    endpoint: string,
    data?: any,
    config?: any
  ): Promise<ApiResponse<T>> {
    try {
      const response: AxiosResponse<ApiResponse<T>> = await this.client.patch(
        endpoint,
        data,
        config
      );
      return response.data;
    } catch (error) {
      return this.handleError(error);
    }
  }

  /**
   * DELETE request
   */
  async delete<T>(
    endpoint: string,
    config?: any
  ): Promise<ApiResponse<T>> {
    try {
      const response: AxiosResponse<ApiResponse<T>> = await this.client.delete(
        endpoint,
        config
      );
      return response.data;
    } catch (error) {
      return this.handleError(error);
    }
  }

  /**
   * Upload file
   */
  async upload<T>(
    endpoint: string,
    formData: FormData,
    onProgress?: (_progress: number) => void
  ): Promise<ApiResponse<T>> {
    try {
      const response: AxiosResponse<ApiResponse<T>> = await this.client.post(
        endpoint,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
          onUploadProgress: (progressEvent) => {
            if (onProgress && progressEvent.total) {
              const progress = Math.round(
                (progressEvent.loaded * 100) / progressEvent.total
              );
              onProgress(progress);
            }
          },
        }
      );
      return response.data;
    } catch (error) {
      return this.handleError(error);
    }
  }

  /**
   * Handle errors
   */
  private handleError(error: any): ApiResponse<any> {
    if (error.response) {
      // Server responded with error
      return {
        success: false,
        message: error.response.data?.message || 'An error occurred',
        error: error.response.data?.error,
        statusCode: error.response.status,
      };
    } else if (error.request) {
      // Request made but no response
      return {
        success: false,
        message:
          'Backend API is not running or is blocked. Start the backend on http://localhost:5000 and check MongoDB settings.',
        error: 'Network error',
        statusCode: 0,
      };
    } else {
      // Error in request setup
      return {
        success: false,
        message: error.message || 'An error occurred',
        error: 'Error',
        statusCode: 0,
      };
    }
  }
}

export const apiClient = new ApiClient();

// Specific API endpoints
export const authApi = {
  signup: <T = unknown>(data: any) => apiClient.post<T>('/auth/signup', data),
  login: <T = unknown>(data: any) => apiClient.post<T>('/auth/login', data),
  logout: () => apiClient.post('/auth/logout'),
  getMe: () => apiClient.get('/auth/me'),
  refreshToken: () => apiClient.post('/auth/refresh'),
  forgotPassword: (email: string) => apiClient.post('/auth/forgot-password', { email }),
  resetPassword: (token: string, password: string) =>
    apiClient.post('/auth/reset-password', { token, password }),
  googleLogin: (token: string) => apiClient.post('/auth/google', { token }),
};

export const restaurantApi = {
  create: (data: any) => apiClient.post('/restaurants', data),
  getAll: (params?: any) => apiClient.get('/restaurants', { params }),
  getById: (id: string) => apiClient.get(`/restaurants/${id}`),
  update: (id: string, data: any) => apiClient.put(`/restaurants/${id}`, data),
  delete: (id: string) => apiClient.delete(`/restaurants/${id}`),
  getByOwner: () => apiClient.get('/restaurants/owner/me'),
  generateQR: (id: string) => apiClient.post(`/restaurants/${id}/qr`, {}),
};

export const dishApi = {
  create: (data: any) => apiClient.post('/dishes', data),
  getByRestaurant: (restaurantId: string, params?: any) =>
    apiClient.get('/dishes', { params: { ...params, restaurantId } }),
  getById: (id: string) => apiClient.get(`/dishes/${id}`),
  update: (id: string, data: any) => apiClient.put(`/dishes/${id}`, data),
  delete: (id: string) => apiClient.delete(`/dishes/${id}`),
  search: (query: string, restaurantId: string) =>
    apiClient.get('/dishes/search', { params: { q: query, restaurant: restaurantId } }),
};

export const uploadApi = {
  menuVideo: (formData: FormData) =>
    apiClient.upload<{ videoUrl?: string; thumbnailUrl?: string }>('/uploads/menu-video', formData),
};

export const orderApi = {
  create: (data: any) => apiClient.post('/orders', data),
  getByRestaurant: (restaurantId: string, params?: any) =>
    apiClient.get(`/orders/restaurant/${restaurantId}`, { params }),
  getById: (id: string) => apiClient.get(`/orders/${id}`),
  update: (id: string, data: any) => apiClient.put(`/orders/${id}`, data),
  getCustomerOrders: () => apiClient.get('/orders/customer/me'),
};

export const paymentApi = {
  createRazorpayOrder: (amount: number, restaurantId: string) =>
    apiClient.post('/payments/razorpay/order', { amount, restaurantId }),
  verifyRazorpayPayment: (data: any) =>
    apiClient.post('/payments/razorpay/verify', data),
  createStripePayment: (amount: number, restaurantId: string) =>
    apiClient.post('/payments/stripe', { amount, restaurantId }),
  getPaymentHistory: (restaurantId: string, params?: any) =>
    apiClient.get(`/payments/history/${restaurantId}`, { params }),
};

export const analyticsApi = {
  getDashboardStats: (restaurantId: string) =>
    apiClient.get(`/analytics/dashboard/${restaurantId}`),
  getOrderStats: (restaurantId: string, params?: any) =>
    apiClient.get(`/analytics/orders/${restaurantId}`, { params }),
  getRevenueStats: (restaurantId: string, params?: any) =>
    apiClient.get(`/analytics/revenue/${restaurantId}`, { params }),
};

export default apiClient;
