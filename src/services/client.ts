import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse, AxiosError } from 'axios';
import { storageService, STORAGE_KEYS } from './AsyncStorageService';
import API_CONFIG from './api.config';

// API Base URL
const API_BASE_URL = API_CONFIG.BASE_URL;

// Create axios instance
const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'x-client-type': 'mobile',
  },
  timeout: 30000, 
});

let refreshAttempts = 0;
const MAX_REFRESH_ATTEMPTS = 1;

// Helper functions for token management
export const setTokens = async (accessToken: string, refreshToken?: string) => {
  try {
    await storageService.set(STORAGE_KEYS.ACCESS_TOKEN, accessToken);
    if (refreshToken) {
      await storageService.set(STORAGE_KEYS.REFRESH_TOKEN, refreshToken);
    }
    // Update axios header
    apiClient.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
  } catch (error) {
    console.error('Error saving tokens:', error);
  }
};

export const getAccessToken = async (): Promise<string | null> => {
  try {
    return await storageService.get(STORAGE_KEYS.ACCESS_TOKEN);
  } catch (error) {
    console.error('Error getting access token:', error);
    return null;
  }
};

export const getRefreshToken = async (): Promise<string | null> => {
  try {
    return await storageService.get(STORAGE_KEYS.REFRESH_TOKEN);
  } catch (error) {
    console.error('Error getting refresh token:', error);
    return null;
  }
};

export const clearTokens = async () => {
  try {
    await storageService.removeMultiple([
      STORAGE_KEYS.ACCESS_TOKEN,
      STORAGE_KEYS.REFRESH_TOKEN,
      STORAGE_KEYS.USER_DATA,
    ]);
    delete apiClient.defaults.headers.common['Authorization'];
    refreshAttempts = 0;
  } catch (error) {
    console.error('Error clearing tokens:', error);
  }
};

export const saveUserData = async (userData: any) => {
  try {
    await storageService.setObject(STORAGE_KEYS.USER_DATA, userData);
  } catch (error) {
    console.error('Error saving user data:', error);
  }
};

export const getUserData = async (): Promise<any | null> => {
  try {
    return await storageService.getObject(STORAGE_KEYS.USER_DATA);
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
