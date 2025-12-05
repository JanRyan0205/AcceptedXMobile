import { useState } from 'react';
import { LoginUseCase } from '../../domain/useCases/loginUseCase';
import { AuthRepository } from '../../data/repositories/AuthRepository';
import { AuthApi } from '../../data/api/authApi';
import { UserMapper } from '../../data/mappers/userMapper';
import { LoginCredentials } from '../../domain/entities/User';
import { AuthResponse } from '../../domain/repositories/IAuthRepository';

export const useLogin = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>('');

  const login = async (credentials: LoginCredentials): Promise<AuthResponse> => {
    setIsLoading(true);
    setError('');

    try {
      const authApi = new AuthApi();
      const userMapper = new UserMapper();
      const authRepository = new AuthRepository(authApi, userMapper);
      const loginUseCase = new LoginUseCase(authRepository);

      const response = await loginUseCase.execute(credentials);

      if (!response.success) {
        throw new Error(response.message || 'Login failed');
      }

      return response;
    } catch (err: any) {
      const errorMessage = err.message || 'Login failed. Please try again.';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    login,
    isLoading,
    error,
  };
};
