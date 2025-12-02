// Auth Context for mobile app - adapted from web version
import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import {
  postApi,
  getApi,
  getMeApi,
  initializeAuth,
  clearAllAuthData,
  setTokens,
  saveUserData,
  getUserData,
} from '../services/api';
import { Alert } from 'react-native';

interface User {
  user_data?: {
    first_name?: string;
    last_name?: string;
    _id?: string;
    email?: string;
    phone_number?: string;
    phone?: string;
    graduation_year?: number;
    grade?: string;
    schools_applied_to?: string;
    target_schools?: string;
    name?: string;
    isAPaidMember?: boolean;
    hasAddedCollege?: boolean;
    request_consult?: boolean;
    isConsulted?: boolean;
  };
  userId?: string;
  role?: string;
}

interface ApiResponse {
  response?: string;
  data?: any;
  role?: string;
  message?: string;
  token?: string;
  refreshToken?: string;
}

// Create AuthContext
export interface AuthContextType {
  user: User | null;
  setUser: (user: User | null) => void;
  applicationData: any;
  setApplicationData: (data: any) => void;

  // Auth actions
  login: (email: string, password: string) => Promise<ApiResponse>;
  userGooglelogin: (
    email: string,
    googleId: string,
    additionalData?: {
      first_name?: string;
      last_name?: string;
      picture?: string;
      idToken?: string;
      isConsulted?: boolean;
    }
  ) => Promise<ApiResponse>;
  register: (userData: any) => Promise<ApiResponse>;
  googleRegister: (userData: any) => Promise<ApiResponse>;
  logout: () => Promise<void>;

  // Loading states
  isLoggingIn: boolean;
  isGoogleLoggingIn: boolean;
  isRegistering: boolean;
  isGoogleRegistering: boolean;

  // Error state
  error: string;

  // Refetch user data
  refetchUserData: () => Promise<void>;

  // Initialization state
  isInitialized: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Default messages
const messages = {
  loginFailed: 'Login failed. Please check your credentials.',
  logoutSuccess: 'You have successfully logged out.',
};

// AuthProvider Component
export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState<string>('');
  const [applicationData, setApplicationData] = useState<any>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isGoogleLoggingIn, setIsGoogleLoggingIn] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [isGoogleRegistering, setIsGoogleRegistering] = useState(false);

  // Function to check authentication status from server
  const checkAuthStatus = async () => {
    try {
      const response = await getMeApi();

      if (response && response?.response === 'success' && response?.data) {
        const userData = response.data;
        const userRole =
          response.role || userData.roleDetails?.role_name || 'user';

        // Regular user
        const user: User = {
          user_data: {
            first_name: userData.first_name,
            last_name: userData.last_name,
            _id: userData._id,
            email: userData.email,
            phone_number: userData.phone_number,
            phone: userData.phone,
            graduation_year: userData.graduation_year,
            grade: userData.grade,
            schools_applied_to: userData.schools_applied_to,
            target_schools: userData.target_schools,
            name: userData.name,
            isAPaidMember: userData.isAPaidMember,
            isConsulted: userData.isConsulted,
            request_consult: userData.request_consult,
          },
          userId: userData._id,
          role: userRole,
        };

        setUser(user);
        setApplicationData(userData);
        await saveUserData(user);

        return true;
      } else {
        return false;
      }
    } catch (error) {
      console.error('Auth check error:', error);
      return false;
    }
  };

  // Check authentication status on mount
  useEffect(() => {
    const initializeAuthProvider = async () => {
      try {
        // Initialize auth headers first
        await initializeAuth();

        // Try to get cached user data first for faster UI
        const cachedUser = await getUserData();
        if (cachedUser) {
          setUser(cachedUser);
          setApplicationData(cachedUser.user_data);
        }

        // Check authentication status with server
        await checkAuthStatus();

        setIsInitialized(true);
      } catch (error) {
        console.error('Auth initialization error:', error);
        setIsInitialized(true);
      }
    };

    initializeAuthProvider();
  }, []);

  // Function to refetch user data
  const refetchUserData = async () => {
    if (user?.userId) {
      try {
        const response = await getApi(`user-data/${user.userId}`);
        if ((response as any)?.response === 'success' && (response as any)?.data) {
          const userData = (response as any).data;
          setApplicationData(userData);
          await saveUserData({ ...user, user_data: userData });
          return userData;
        }
        return null;
      } catch (error) {
        console.error('Refetch user data error:', error);
        return null;
      }
    }
    return null;
  };

  const login = async (email: string, password: string): Promise<ApiResponse> => {
    setIsLoggingIn(true);
    setError('');

    try {
      const response = await postApi('/get-started', { email, password });
      const apiResponse = response as ApiResponse;

      if (apiResponse.response === 'success' && apiResponse.data) {
        const responseData = apiResponse.data;

        // Save tokens if provided (for mobile, backend should send tokens)
        if (apiResponse.token) {
          await setTokens(apiResponse.token, apiResponse.refreshToken);
        }

        const userData: User = {
          user_data: {
            first_name: responseData.first_name,
            last_name: responseData.last_name,
            _id: responseData._id,
            email: responseData.email,
            phone_number: responseData.phone_number,
            phone: responseData.phone,
            graduation_year: responseData.graduation_year,
            grade: responseData.grade,
            schools_applied_to: responseData.schools_applied_to,
            target_schools: responseData.target_schools,
            name: responseData.name,
            isAPaidMember: responseData.isAPaidMember,
            isConsulted: responseData.isConsulted,
            request_consult: responseData.request_consult,
          },
          userId: responseData._id,
          role: apiResponse.role || responseData?.role || responseData?.roleDetails?.role_name || 'user',
        };

        setUser(userData);
        setApplicationData(responseData);
        await saveUserData(userData);
        await initializeAuth();

        return apiResponse;
      } else {
        throw new Error(apiResponse.message || messages.loginFailed);
      }
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.message || messages.loginFailed;
      setError(errorMessage);
      Alert.alert('Login Failed', errorMessage);
      throw err;
    } finally {
      setIsLoggingIn(false);
    }
  };

  const userGooglelogin = async (
    email: string,
    googleId: string,
    additionalData?: {
      first_name?: string;
      last_name?: string;
      picture?: string;
      idToken?: string;
      isConsulted?: boolean;
    }
  ): Promise<ApiResponse> => {
    setIsGoogleLoggingIn(true);
    setError('');

    try {
      const response = await postApi('/login-google', {
        email,
        googleId,
        ...additionalData,
      });
      const apiResponse = response as ApiResponse;

      if (apiResponse.response === 'success' && apiResponse.data) {
        const responseData = apiResponse.data;

        // Save tokens if provided
        if (apiResponse.token) {
          await setTokens(apiResponse.token, apiResponse.refreshToken);
        }

        const userData: User = {
          user_data: {
            first_name: responseData.first_name,
            last_name: responseData.last_name,
            _id: responseData._id,
            email: responseData.email,
            phone_number: responseData.phone_number,
            phone: responseData.phone,
            graduation_year: responseData.graduation_year,
            grade: responseData.grade,
            schools_applied_to: responseData.schools_applied_to,
            target_schools: responseData.target_schools,
            name: responseData.name,
            isAPaidMember: responseData.isAPaidMember,
          },
          userId: responseData._id,
          role: apiResponse.role || 'user',
        };

        setUser(userData);
        setApplicationData(responseData);
        await saveUserData(userData);
        await initializeAuth();

        return apiResponse;
      } else {
        throw new Error(apiResponse.message || 'Google login failed');
      }
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.message || 'Google login failed';
      setError(errorMessage);
      Alert.alert('Google Login Failed', errorMessage);
      throw err;
    } finally {
      setIsGoogleLoggingIn(false);
    }
  };

  const register = async (userData: any): Promise<ApiResponse> => {
    setIsRegistering(true);
    setError('');

    try {
      const response = await postApi('/register-user', userData);
      const apiResponse = response as ApiResponse;

      if (apiResponse.response === 'success') {
        return apiResponse;
      } else {
        throw new Error(apiResponse.message || 'Registration failed');
      }
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.message || 'Registration failed';
      setError(errorMessage);
      Alert.alert('Registration Failed', errorMessage);
      throw err;
    } finally {
      setIsRegistering(false);
    }
  };

  const googleRegister = async (userData: any): Promise<ApiResponse> => {
    setIsGoogleRegistering(true);
    setError('');

    try {
      const response = await postApi('/register-google', userData);
      const apiResponse = response as ApiResponse;

      if (apiResponse.response === 'success') {
        return apiResponse;
      } else {
        throw new Error(apiResponse.message || 'Google registration failed');
      }
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.message || 'Google registration failed';
      setError(errorMessage);
      Alert.alert('Google Registration Failed', errorMessage);
      throw err;
    } finally {
      setIsGoogleRegistering(false);
    }
  };

  const logout = async () => {
    try {
      // Call logout endpoint to clear server-side tokens (if using cookies)
      try {
        await postApi('/logout', {});
      } catch (error) {
        // Logout error handled silently
      }

      // Clear all authentication data
      await clearAllAuthData();

      // Clear React state
      setUser(null);
      setApplicationData(null);
      setError('');

      // Re-initialize auth (clears headers)
      await initializeAuth();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const value: AuthContextType = {
    user,
    setUser,
    applicationData,
    setApplicationData,
    login,
    userGooglelogin,
    register,
    googleRegister,
    logout,
    refetchUserData,

    // Loading states
    isLoggingIn,
    isGoogleLoggingIn,
    isRegistering,
    isGoogleRegistering,

    // Error state
    error,

    // Initialization state
    isInitialized,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Custom Hook
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
