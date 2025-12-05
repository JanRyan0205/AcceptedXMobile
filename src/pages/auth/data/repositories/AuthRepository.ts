import { IAuthRepository, AuthResponse } from '../../domain/repositories/IAuthRepository';
import { User, LoginCredentials, RegisterData, GoogleLoginData } from '../../domain/entities/User';
import { AuthApi } from '../api/authApi';
import { UserMapper } from '../mappers/userMapper';
import { setTokens, clearTokens, saveUserData, initializeAuth } from '@/services/client';

export class AuthRepository implements IAuthRepository {
  constructor(
    private api: AuthApi,
    private mapper: UserMapper
  ) {}

  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const dto = await this.api.login(credentials.email, credentials.password);
    const response = this.mapper.toAuthResponse(dto);

    if (response.success && response.user && response.token) {
      await setTokens(response.token, response.refreshToken);
      await saveUserData(response.user);
      await initializeAuth();
    }

    return response;
  }

  async register(data: RegisterData): Promise<AuthResponse> {
    const dto = await this.api.register(data);
    const response = this.mapper.toAuthResponse(dto);

    return response;
  }

  async googleLogin(data: GoogleLoginData): Promise<AuthResponse> {
    const dto = await this.api.googleLogin(data);
    const response = this.mapper.toAuthResponse(dto);

    if (response.success && response.user && response.token) {
      await setTokens(response.token, response.refreshToken);
      await saveUserData(response.user);
      await initializeAuth();
    }

    return response;
  }

  async googleRegister(data: any): Promise<AuthResponse> {
    const dto = await this.api.googleRegister(data);
    const response = this.mapper.toAuthResponse(dto);

    return response;
  }

  async logout(): Promise<void> {
    await this.api.logout();
    await clearTokens();
    await initializeAuth();
  }

  async getCurrentUser(): Promise<User | null> {
    const response = await this.api.getCurrentUser();

    if (response && response.response === 'success' && response.data) {
      const role = response.role || response.data.roleDetails?.role_name || 'user';
      return this.mapper.toDomain(response.data, role);
    }

    return null;
  }

  async checkUserScore(userId: string): Promise<boolean> {
    try {
      const response = await this.api.getUserScore(userId);
      return response.response === 'success' && !!response.data;
    } catch (error) {
      return false;
    }
  }
}
