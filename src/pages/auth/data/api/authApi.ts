import { postApi, getApi } from '@/services/client';
import { LoginResponseDto, RegisterResponseDto, ScoreResponseDto } from '../dto/AuthDto';

export class AuthApi {
  async login(email: string, password: string): Promise<LoginResponseDto> {
    return await postApi<LoginResponseDto>('/get-started', { email, password });
  }

  async register(userData: any): Promise<RegisterResponseDto> {
    return await postApi<RegisterResponseDto>('/register-user', userData);
  }

  async googleLogin(data: any): Promise<LoginResponseDto> {
    return await postApi<LoginResponseDto>('/login-google', data);
  }

  async googleRegister(userData: any): Promise<RegisterResponseDto> {
    return await postApi<RegisterResponseDto>('/register-google', userData);
  }

  async logout(): Promise<void> {
    try {
      await postApi('/logout', {});
    } catch (error) {
      console.error('Logout API error:', error);
    }
  }

  async getCurrentUser(): Promise<any> {
    return await getApi('/me');
  }

  async getUserScore(userId: string): Promise<ScoreResponseDto> {
    return await getApi<ScoreResponseDto>(`/score/${userId}`);
  }
}
