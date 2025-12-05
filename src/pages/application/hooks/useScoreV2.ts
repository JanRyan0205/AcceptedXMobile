// Score V2 hooks for React Native - adapted from web version
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getApi, postApi, putApi, deleteApi } from '../../../services/api';
import { useAuth } from '@/contexts/AuthProvider';
import { Alert } from 'react-native';
import type { ScoreV2Result, ApiResponse } from '../types/score.types';

// Main hook for ScoreV2 endpoints
export const useScoreV2 = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Get score by user ID - using /score/ endpoint (same as website)
  const useGetScoreByUserId = (userId?: string) => {
    return useQuery<ApiResponse<ScoreV2Result>>({
      queryKey: ['score-result', userId],
      queryFn: () => getApi(`/score/${userId}`),
      enabled: !!userId,
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: 2,
    });
  };

  // Generate/create new score - using /scoreV2 endpoint for generation
  const useGenerateScore = () => {
    return useMutation({
      mutationFn: async (userId: string): Promise<ApiResponse<ScoreV2Result>> => {
        return await postApi('/scoreV2', { userId });
      },
      onSuccess: (data) => {
        queryClient.invalidateQueries({ queryKey: ['score-result'] });
        queryClient.invalidateQueries({ queryKey: ['scoreV2-result'] });
        queryClient.invalidateQueries({ queryKey: ['goals'] });
        if (data.data) {
          queryClient.setQueryData(['score-result', data.data.userId], data);
        }
      },
      onError: (error: any) => {
        const errorMessage = error?.response?.data?.message || error?.message || 'Failed to generate score';
        Alert.alert('Error', errorMessage);
        throw new Error(errorMessage);
      },
    });
  };

  // Regenerate score by userId
  const useRegenerateScoreByUserId = () => {
    return useMutation({
      mutationFn: async (userId: string): Promise<ApiResponse<ScoreV2Result>> => {
        return await putApi(`/scoreV2/regenerate/${userId}`, {});
      },
      onSuccess: (data) => {
        queryClient.invalidateQueries({ queryKey: ['score-result'] });
        queryClient.invalidateQueries({ queryKey: ['scoreV2-result'] });
        queryClient.invalidateQueries({ queryKey: ['goals'] });
        if (data.data) {
          queryClient.setQueryData(['score-result', data.data.userId], data);
        }
        Alert.alert('Success', 'Score regenerated successfully');
      },
      onError: (error: any) => {
        const errorMessage = error?.response?.data?.message || error?.message || 'Failed to regenerate score';
        Alert.alert('Error', errorMessage);
        throw new Error(errorMessage);
      },
    });
  };

  return {
    // Queries
    useGetScoreByUserId,

    // Mutations
    useGenerateScore,
    useRegenerateScoreByUserId,

    // Convenience for current user
    useGetCurrentUserScore: () => useGetScoreByUserId(user?.userId),
  };
};

// Convenience hook for current user's ScoreV2 result
export const useCurrentUserScoreV2 = () => {
  const { user } = useAuth();
  const { useGetScoreByUserId } = useScoreV2();
  return useGetScoreByUserId(user?.userId);
};

// Hook for generating ScoreV2 for a given user
export const useGenerateScoreV2 = () => {
  const { useGenerateScore } = useScoreV2();
  return useGenerateScore();
};

// Hook to check if user has completed the form/has a score
// Uses /score/ endpoint (same as website)
export const useHasScore = (userId?: string) => {
  const { data, isLoading, error } = useQuery<ApiResponse<ScoreV2Result>>({
    queryKey: ['score-check', userId],
    queryFn: () => getApi(`/score/${userId}`),
    enabled: !!userId,
    retry: false, // Don't retry on 404
    staleTime: 0, // Always fetch fresh data for auth checks
  });

  return {
    hasScore: data?.response === 'success' && !!data?.data,
    isLoading,
    error,
    scoreData: data?.data,
  };
};
