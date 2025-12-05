// Auth Provider using clean architecture
import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { Alert } from 'react-native';
import { User, LoginCredentials, RegisterData, GoogleLoginData } from '@/pages/auth/domain/entities/User';
import { AuthApi } from '@/pages/auth/data/api/authApi';
import { UserMapper } from '@/pages/auth/data/mappers/userMapper';
import { AuthRepository } from '@/pages/auth/data/repositories/AuthRepository';
import { LoginUseCase } from '@/pages/auth/domain/useCases/loginUseCase';
import { RegisterUseCase } from '@/pages/auth/domain/useCases/registerUseCase';
import { getUserData, initializeAuth } from '@/services/client';

// Extended User type for backward compatibility
export interface LegacyUser extends User {
  userId?: string;
  user_data?: any;
}

export interface AuthContextType {
  user: LegacyUser | null;
  setUser: (user: LegacyUser | null) => void;
  applicationData: any;
  setApplicationData: (data: any) => void;

  // Auth actions
  login: (email: string, password: string) => Promise<any>;
  userGooglelogin: (email: string, googleId: string, additionalData?: any) => Promise<any>;
  register: (userData: any) => Promise<any>;
  googleRegister: (userData: any) => Promise<any>;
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

  // Check if user has score
  checkUserScore: (userId: string) => Promise<boolean>;

  // Initialization state
  isInitialized: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Initialize repository and use cases (could use DI container)
const authApi = new AuthApi();
const userMapper = new UserMapper();
const authRepository = new AuthRepository(authApi, userMapper);
const loginUseCase = new LoginUseCase(authRepository);
const registerUseCase = new RegisterUseCase(authRepository);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<LegacyUser | null>(null);
  const [applicationData, setApplicationData] = useState<any>(null);
  const [error, setError] = useState<string>('');
  const [isInitialized, setIsInitialized] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isGoogleLoggingIn, setIsGoogleLoggingIn] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [isGoogleRegistering, setIsGoogleRegistering] = useState(false);

  // Check authentication status on mount
  useEffect(() => {
    const initializeAuthProvider = async () => {
      try {
        await initializeAuth();

        // Try to get cached user data
        const cachedUser = await getUserData();
        if (cachedUser) {
          setUser(cachedUser);
        }

        // Check authentication status with server
        try {
          const currentUser = await authRepository.getCurrentUser();
          if (currentUser) {
            setUser(currentUser);
          }
        } catch (error) {
          console.error('Failed to fetch current user:', error);
        }

        setIsInitialized(true);
      } catch (error) {
        console.error('Auth initialization error:', error);
        setIsInitialized(true);
      }
    };

    initializeAuthProvider();
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoggingIn(true);
    setError('');

    try {
      const response = await loginUseCase.execute({ email, password });

      if (response.success && response.user) {
        // Add legacy properties for backward compatibility
        const legacyUser: LegacyUser = {
          ...response.user,
          userId: response.user.id, // Map id to userId for backward compatibility
          user_data: {
            first_name: response.user.firstName,
            last_name: response.user.lastName,
            _id: response.user.id,
            email: response.user.email,
            phone_number: response.user.phoneNumber,
            graduation_year: response.user.graduationYear,
            grade: response.user.grade,
            schools_applied_to: response.user.schoolsAppliedTo,
            target_schools: response.user.targetSchools,
            isAPaidMember: response.user.isAPaidMember,
            isConsulted: response.user.isConsulted,
            request_consult: response.user.requestConsult,
            form_tracker: response.user.formTracker,
          }
        };
        setUser(legacyUser);
        setApplicationData(legacyUser.user_data);

        // Return data in old format for compatibility
        return {
          response: 'success',
          data: {
            _id: response.user.id,
            first_name: response.user.firstName,
            last_name: response.user.lastName,
            email: response.user.email,
            phone_number: response.user.phoneNumber,
            phone: response.user.phone,
            graduation_year: response.user.graduationYear,
            grade: response.user.grade,
            schools_applied_to: response.user.schoolsAppliedTo,
            target_schools: response.user.targetSchools,
            name: response.user.name,
            isAPaidMember: response.user.isAPaidMember,
            isConsulted: response.user.isConsulted,
            request_consult: response.user.requestConsult,
            form_tracker: response.user.formTracker,
          },
          role: response.user.role,
        };
      } else {
        throw new Error(response.message || 'Login failed');
      }
    } catch (err: any) {
      const errorMessage = err.message || 'Login failed';
      setError(errorMessage);
      Alert.alert('Login Failed', errorMessage);
      throw err;
    } finally {
      setIsLoggingIn(false);
    }
  };

  const userGooglelogin = async (email: string, googleId: string, additionalData?: any) => {
    setIsGoogleLoggingIn(true);
    setError('');

    try {
      const response = await authRepository.googleLogin({ email, googleId, ...additionalData });

      if (response.success && response.user) {
        setUser(response.user);

        return {
          response: 'success',
          data: response.user,
          role: response.user.role,
        };
      } else {
        throw new Error(response.message || 'Google login failed');
      }
    } catch (err: any) {
      const errorMessage = err.message || 'Google login failed';
      setError(errorMessage);
      Alert.alert('Google Login Failed', errorMessage);
      throw err;
    } finally {
      setIsGoogleLoggingIn(false);
    }
  };

  const register = async (userData: any) => {
    setIsRegistering(true);
    setError('');

    try {
      const response = await registerUseCase.execute(userData);

      if (response.success) {
        return { response: 'success' };
      } else {
        throw new Error(response.message || 'Registration failed');
      }
    } catch (err: any) {
      const errorMessage = err.message || 'Registration failed';
      setError(errorMessage);
      Alert.alert('Registration Failed', errorMessage);
      throw err;
    } finally {
      setIsRegistering(false);
    }
  };

  const googleRegister = async (userData: any) => {
    setIsGoogleRegistering(true);
    setError('');

    try {
      const response = await authRepository.googleRegister(userData);

      if (response.success) {
        return { response: 'success' };
      } else {
        throw new Error(response.message || 'Google registration failed');
      }
    } catch (err: any) {
      const errorMessage = err.message || 'Google registration failed';
      setError(errorMessage);
      Alert.alert('Google Registration Failed', errorMessage);
      throw err;
    } finally {
      setIsGoogleRegistering(false);
    }
  };

  const logout = async () => {
    try {
      await authRepository.logout();
      setUser(null);
      setError('');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const refetchUserData = async () => {
    if (user?.id) {
      try {
        const currentUser = await authRepository.getCurrentUser();
        if (currentUser) {
          setUser(currentUser);
        }
      } catch (error) {
        console.error('Refetch user data error:', error);
      }
    }
  };

  const checkUserScore = async (userId: string): Promise<boolean> => {
    return await authRepository.checkUserScore(userId);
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
    checkUserScore,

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
