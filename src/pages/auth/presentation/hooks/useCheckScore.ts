import { AuthRepository } from '../../data/repositories/AuthRepository';
import { AuthApi } from '../../data/api/authApi';
import { UserMapper } from '../../data/mappers/userMapper';

export const useCheckScore = () => {
  const checkUserScore = async (userId: string): Promise<boolean> => {
    const authApi = new AuthApi();
    const userMapper = new UserMapper();
    const authRepository = new AuthRepository(authApi, userMapper);

    return await authRepository.checkUserScore(userId);
  };

  return { checkUserScore };
};
