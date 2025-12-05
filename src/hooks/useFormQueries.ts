/**
 * Form Query Hooks
 * React Query hooks for managing form data
 * Replicates the AcceptedX website's query pattern
 */

import { useQuery, useMutation, useQueryClient, type UseQueryResult } from '@tanstack/react-query';
import {
  getStudentResponse,
  getAcademics,
  createAcademics,
  updateAcademics,
  createOrUpdatePersonalBackground,
  createClub,
  updateClub,
  deleteClub,
  createCompetition,
  updateCompetition,
  deleteCompetition,
  createInternship,
  updateInternship,
  deleteInternship,
  createCommunityService,
  updateCommunityService,
  deleteCommunityService,
  createSport,
  updateSport,
  deleteSport,
  createProject,
  updateProject,
  deleteProject,
  createSocialValidation,
  generateScoreV2,
  getScoreV2,
  regenerateScoreV2,
  type PersonalBackgroundData,
  type AcademicData,
  type ClubData,
  type CompetitionData,
  type InternshipData,
  type CommunityServiceData,
  type SportData,
  type ProjectData,
  type SocialData,
  type ScoreV2Result,
} from '@/services/formApi';

// ==================== STUDENT RESPONSE ====================

export const useStudentResponse = (userId: string | null | undefined): UseQueryResult<any> => {
  return useQuery({
    queryKey: ['studentResponse', userId],
    queryFn: () => getStudentResponse(userId!),
    enabled: !!userId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

// ==================== PERSONAL BACKGROUND ====================

export const useSavePersonalBackground = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: PersonalBackgroundData) => createOrUpdatePersonalBackground(data),
    onSuccess: (_, variables) => {
      // Invalidate student response to refetch latest data
      queryClient.invalidateQueries({ queryKey: ['studentResponse', variables.user_id] });
    },
  });
};

// ==================== ACADEMICS ====================

export const useAcademics = (userId: string | null | undefined): UseQueryResult<any> => {
  return useQuery({
    queryKey: ['academics', userId],
    queryFn: () => getAcademics(userId!),
    enabled: !!userId,
    staleTime: 5 * 60 * 1000,
  });
};

export const useCreateAcademics = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: AcademicData) => createAcademics(data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['academics', variables.user_id] });
      queryClient.invalidateQueries({ queryKey: ['studentResponse', variables.user_id] });
    },
  });
};

export const useUpdateAcademics = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: AcademicData }) => updateAcademics(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['academics', variables.data.user_id] });
      queryClient.invalidateQueries({ queryKey: ['studentResponse', variables.data.user_id] });
    },
  });
};

// ==================== CLUBS ====================

export const useCreateClub = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: ClubData) => createClub(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['studentResponse'] });
    },
  });
};

export const useUpdateClub = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: ClubData }) => updateClub(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['studentResponse'] });
    },
  });
};

export const useDeleteClub = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, user_id }: { id: string; user_id: string }) => deleteClub(id, user_id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['studentResponse'] });
    },
  });
};

// ==================== COMPETITIONS ====================

export const useCreateCompetition = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CompetitionData) => createCompetition(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['studentResponse'] });
    },
  });
};

export const useUpdateCompetition = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: CompetitionData }) => updateCompetition(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['studentResponse'] });
    },
  });
};

export const useDeleteCompetition = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, user_id }: { id: string; user_id: string }) => deleteCompetition(id, user_id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['studentResponse'] });
    },
  });
};

// ==================== INTERNSHIPS ====================

export const useCreateInternship = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: InternshipData) => createInternship(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['studentResponse'] });
    },
  });
};

export const useUpdateInternship = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: InternshipData }) => updateInternship(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['studentResponse'] });
    },
  });
};

export const useDeleteInternship = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, user_id }: { id: string; user_id: string }) => deleteInternship(id, user_id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['studentResponse'] });
    },
  });
};

// ==================== COMMUNITY SERVICE ====================

export const useCreateCommunityService = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CommunityServiceData) => createCommunityService(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['studentResponse'] });
    },
  });
};

export const useUpdateCommunityService = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: CommunityServiceData }) =>
      updateCommunityService(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['studentResponse'] });
    },
  });
};

export const useDeleteCommunityService = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, user_id }: { id: string; user_id: string }) => deleteCommunityService(id, user_id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['studentResponse'] });
    },
  });
};

// ==================== SPORTS ====================

export const useCreateSport = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: SportData) => createSport(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['studentResponse'] });
    },
  });
};

export const useUpdateSport = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: SportData }) => updateSport(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['studentResponse'] });
    },
  });
};

export const useDeleteSport = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, user_id }: { id: string; user_id: string }) => deleteSport(id, user_id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['studentResponse'] });
    },
  });
};

// ==================== PROJECTS ====================

export const useCreateProject = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: ProjectData) => createProject(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['studentResponse'] });
    },
  });
};

export const useUpdateProject = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: ProjectData }) => updateProject(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['studentResponse'] });
    },
  });
};

export const useDeleteProject = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, user_id }: { id: string; user_id: string }) => deleteProject(id, user_id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['studentResponse'] });
    },
  });
};

// ==================== SOCIAL VALIDATION ====================

export const useCreateSocialValidation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: SocialData) => createSocialValidation(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['studentResponse'] });
    },
  });
};

// ==================== SCORING ====================

/**
 * Get existing ScoreV2 for a user
 */
export const useScoreV2 = (userId: string | null | undefined): UseQueryResult<ScoreV2Result> => {
  return useQuery({
    queryKey: ['scoreV2', userId],
    queryFn: () => getScoreV2(userId!),
    enabled: !!userId,
    staleTime: 5 * 60 * 1000,
    retry: false, // Don't retry if score doesn't exist
  });
};

/**
 * Generate new ScoreV2
 */
export const useGenerateScoreV2 = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) => generateScoreV2(userId),
    onSuccess: (_, userId) => {
      queryClient.invalidateQueries({ queryKey: ['scoreV2', userId] });
      queryClient.invalidateQueries({ queryKey: ['studentResponse', userId] });
    },
  });
};

/**
 * Regenerate existing ScoreV2
 */
export const useRegenerateScoreV2 = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) => regenerateScoreV2(userId),
    onSuccess: (_, userId) => {
      queryClient.invalidateQueries({ queryKey: ['scoreV2', userId] });
      queryClient.invalidateQueries({ queryKey: ['studentResponse', userId] });
    },
  });
};
