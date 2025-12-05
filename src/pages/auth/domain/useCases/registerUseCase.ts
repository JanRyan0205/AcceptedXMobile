import { IAuthRepository, AuthResponse } from '../repositories/IAuthRepository';
import { RegisterData } from '../entities/User';

export class RegisterUseCase {
  constructor(private authRepository: IAuthRepository) {}

  async execute(data: RegisterData): Promise<AuthResponse> {
    // Business validation
    if (!data.email || !data.email.trim()) {
      throw new Error('Email is required');
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(data.email)) {
      throw new Error('Please enter a valid email address');
    }

    if (!data.password || !data.password.trim()) {
      throw new Error('Password is required');
    }

    if (data.password.length < 6) {
      throw new Error('Password must be at least 6 characters');
    }

    return await this.authRepository.register(data);
  }
}
