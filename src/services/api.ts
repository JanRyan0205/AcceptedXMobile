// API service for mobile app - adapted from web version
import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse, AxiosError } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import API_CONFIG from '../config/api.config';

// API Base URL
const API_BASE_URL = API_CONFIG.BASE_URL;

// Create axios instance
const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'x-client-type': 'mobile', // Identify as mobile client for backend
  },
  timeout: 30000, // 30 seconds
});

// Token storage keys
const ACCESS_TOKEN_KEY = '@auth_access_token';
const REFRESH_TOKEN_KEY = '@auth_refresh_token';
const USER_DATA_KEY = '@auth_user_data';

// Track refresh attempts to prevent infinite loops
let refreshAttempts = 0;
const MAX_REFRESH_ATTEMPTS = 1;

// Helper functions for token management
export const setTokens = async (accessToken: string, refreshToken?: string) => {
  try {
    await AsyncStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
    if (refreshToken) {
      await AsyncStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
    }
    // Update axios header
    apiClient.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
  } catch (error) {
    console.error('Error saving tokens:', error);
  }
};

export const getAccessToken = async (): Promise<string | null> => {
  try {
    return await AsyncStorage.getItem(ACCESS_TOKEN_KEY);
  } catch (error) {
    console.error('Error getting access token:', error);
    return null;
  }
};

export const getRefreshToken = async (): Promise<string | null> => {
  try {
    return await AsyncStorage.getItem(REFRESH_TOKEN_KEY);
  } catch (error) {
    console.error('Error getting refresh token:', error);
    return null;
  }
};

export const clearTokens = async () => {
  try {
    await AsyncStorage.multiRemove([ACCESS_TOKEN_KEY, REFRESH_TOKEN_KEY, USER_DATA_KEY]);
    delete apiClient.defaults.headers.common['Authorization'];
    refreshAttempts = 0;
  } catch (error) {
    console.error('Error clearing tokens:', error);
  }
};

export const saveUserData = async (userData: any) => {
  try {
    await AsyncStorage.setItem(USER_DATA_KEY, JSON.stringify(userData));
  } catch (error) {
    console.error('Error saving user data:', error);
  }
};

export const getUserData = async (): Promise<any | null> => {
  try {
    const userData = await AsyncStorage.getItem(USER_DATA_KEY);
    return userData ? JSON.parse(userData) : null;
  } catch (error) {
    console.error('Error getting user data:', error);
    return null;
  }
};

// Initialize auth headers from stored token
export const initializeAuth = async () => {
  try {
    const token = await getAccessToken();
    if (token) {
      apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
    refreshAttempts = 0;
  } catch (error) {
    console.error('Error initializing auth:', error);
  }
};

// Request interceptor - add token to requests
apiClient.interceptors.request.use(
  async (config) => {
    const token = await getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - handle token refresh
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as AxiosRequestConfig & { _retry?: boolean };

    // Prevent infinite loops
    const isRefreshTokenRequest = originalRequest.url?.includes('/refresh-token');

    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !isRefreshTokenRequest &&
      refreshAttempts < MAX_REFRESH_ATTEMPTS
    ) {
      originalRequest._retry = true;
      refreshAttempts++;

      try {
        // Try to refresh token
        const refreshToken = await getRefreshToken();
        if (refreshToken) {
          const refreshResponse = await apiClient.post('/refresh-token', {
            refreshToken
          });

          if (refreshResponse.status === 200 && refreshResponse.data.token) {
            await setTokens(refreshResponse.data.token, refreshResponse.data.refreshToken);
            refreshAttempts = 0;

            // Retry the original request
            return apiClient(originalRequest);
          }
        }
      } catch (refreshError) {
        console.error('Token refresh failed:', refreshError);
        refreshAttempts = 0;
        await clearTokens();
        return Promise.reject(refreshError);
      }
    } else if (error.response?.status === 401 && isRefreshTokenRequest) {
      refreshAttempts = 0;
      await clearTokens();
    }

    return Promise.reject(error);
  }
);

// Generic API request function
type RequestData = Record<string, unknown> | FormData | null;

const request = async <T = unknown>(
  method: 'get' | 'post' | 'put' | 'patch' | 'delete',
  endpoint: string,
  data: RequestData = null
): Promise<T> => {
  try {
    const config: AxiosRequestConfig = {
      method,
      url: endpoint,
      data: data instanceof FormData ? data : data || undefined,
      headers: data instanceof FormData
        ? { 'Content-Type': 'multipart/form-data' }
        : { 'Content-Type': 'application/json' },
    };

    // Handle query parameters for GET requests
    if (method === 'get' && data && typeof data === 'object' && 'params' in data) {
      config.params = data.params;
    }

    const response: AxiosResponse<T> = await apiClient(config);
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Export API functions
export const postApi = <T = unknown>(endpoint: string, data: RequestData): Promise<T> =>
  request<T>('post', endpoint, data);

export const getApi = <T = unknown>(
  endpoint: string,
  params?: Record<string, unknown>
): Promise<T> => request<T>('get', endpoint, params ? { params } : undefined);

export const putApi = <T = unknown>(endpoint: string, data: RequestData): Promise<T> =>
  request<T>('put', endpoint, data);

export const patchApi = <T = unknown>(endpoint: string, data: RequestData): Promise<T> =>
  request<T>('patch', endpoint, data);

export const deleteApi = <T = unknown>(endpoint: string, data?: RequestData): Promise<T> =>
  request<T>('delete', endpoint, data);

// Custom API function for /me endpoint that handles 401 errors gracefully
export const getMeApi = async (): Promise<any> => {
  try {
    const response = await apiClient.get('/me');
    return response.data;
  } catch (error) {
    const axiosError = error as AxiosError;
    if (axiosError.response?.status === 401) {
      return null;
    }
    throw error;
  }
};

// Clear all authentication data
export const clearAllAuthData = async () => {
  await clearTokens();
};

export default apiClient;
