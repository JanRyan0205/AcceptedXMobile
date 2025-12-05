import { User, LoginCredentials, RegisterData, GoogleLoginData } from '../entities/User';

export interface AuthResponse {
  success: boolean;
  user?: User;
  token?: string;
  refreshToken?: string;
  message?: string;
}

export interface IAuthRepository {
  login(credentials: LoginCredentials): Promise<AuthResponse>;
  register(data: RegisterData): Promise<AuthResponse>;
  googleLogin(data: GoogleLoginData): Promise<AuthResponse>;
  googleRegister(data: any): Promise<AuthResponse>;
  logout(): Promise<void>;
  getCurrentUser(): Promise<User | null>;
  checkUserScore(userId: string): Promise<boolean>;
}
