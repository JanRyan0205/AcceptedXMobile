// Presentation exports
export { default as LoginScreen } from './presentation/screens/LoginScreen';
export { useLogin } from './presentation/hooks/useLogin';
export { useCheckScore } from './presentation/hooks/useCheckScore';

// Domain exports
export type { User, LoginCredentials, RegisterData, GoogleLoginData } from './domain/entities/User';
export type { AuthResponse } from './domain/repositories/IAuthRepository';
