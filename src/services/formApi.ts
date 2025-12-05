import { getApi, postApi, putApi, deleteApi } from '@/services/client';

// ==================== TYPES ====================

export interface PersonalBackgroundData {
  [key: string]: unknown;
  grade?: string;
  graduation_year?: number;
  city?: string;
  state?: string;
  country?: string;
  family_income?: string;
  major_study_interested?: string; 
  hobbies?: string[];
  sustainable_development_goals?: string[];
  positive_impact?: string;
  initiated_your_desire?: string;
  dream_career?: string;
  user_id?: string;
}

export interface AcademicData {
  [key: string]: unknown;
  gpa_weighted?: string;
  gpa_unweighted?: string;
  gpa_weighted_out_of?: string;
  gpa_type?: string[];
  ap_classes?: string[];
  ap_classes_score?: number[];
  honor_classes?: string[];
  honor_classes_score?: (string | number)[];
  ib_classes?: string[];
  ib_classes_score?: number[];
  score_type?: string[];
  psat_score?: string;
  sat_score?: string;
  act_score?: string;
  math_grade?: string;
  english_grade?: string;
  science_grade?: string;
  history_grade?: string;
  typical_grade_subject?: string;
  summer_programs?: Array<{
    program_name: string;
    organization: string;
    duration: string;
  }>;
  user_id?: string;
}

export interface ClubData {
  [key: string]: unknown;
  name: string;
  position?: string;
  how_long?: string;
  total_hours?: number;
  hours_each_week?: number;
  done?: boolean;
  isNewItem?: boolean;
}

export interface CompetitionData {
  [key: string]: unknown;
  name: string;
  position?: string;
  how_long?: string;
  total_hours?: number;
  hours_each_week?: number;
  done?: boolean;
  isNewItem?: boolean;
}

export interface InternshipData {
  [key: string]: unknown;
  name: string;
  role?: string;
  hours_each_week?: number;
  story?: string;
  isNewItem?: boolean;
}

export interface CommunityServiceData {
  [key: string]: unknown;
  title: string;
  total_hours?: number;
  hours?: number;
  organization?: string;
  what_you_did?: string;
  why_important_to?: string;
  recognition_status?: boolean;
  recognition?: string;
  isNewItem?: boolean;
}

export interface SportData {
  [key: string]: unknown;
  name: string;
  where?: string;
  position: string;
  years: string;
  isNewItem?: boolean;
}

export interface ProjectData {
  [key: string]: unknown;
  type?: string;
  problem?: string;
  describe?: string;
  important_to_you?: string;
  published_in_status?: boolean;
  published_in?: string;
  presented_status?: boolean;
  presented_level?: string;
  publication_role?: string;
  publication_prestige?: string;
  coauthor_seat?: number;
  isNewItem?: boolean;
}

export interface SocialData {
  [key: string]: unknown;
  placement_status?: boolean;
  featured_in?: Array<{
    type: string;
    description: string;
    isNewItem?: boolean;
  }>;
  invited_to_speak?: Array<{
    description: string;
    isNewItem?: boolean;
  }>;
}

export interface ScoreV2Result {
  _id: string;
  userId: string;
  total_score: number;
  academics: {
    final_score: number;
    gpa_score: number;
    courses_score: number;
    test_score: number;
    sat?: number;
    act?: number;
    psat?: number;
  };
  extracurriculars: {
    final_score: number;
    club_score?: number;
    competition_score?: number;
  };
  community_service: {
    final_score: number;
    hours?: number;
    recognition?: number;
  };
  social_score: {
    final_score: number;
    competition_award?: number;
    online_presence?: number;
    media_public_recognition?: number;
    research_academic?: number;
  };
  internship_shadowing: {
    final_score: number;
  };
  passion_project_research: {
    final_score: number;
    relevance_data?: Record<string, any>;
  };
  research: {
    final_score: number;
    relevance_data?: Record<string, any>;
  };
  ax_score_relevancy?: {
    academic?: { long: string; short: string };
    extracurricular?: { long: string; short: string };
    projects?: { long: string; short: string };
    social_validation?: { long: string; short: string };
    strength_gap_analysis?: { long: string };
    relevancy?: { long: string; score: number };
  };
  thread_id?: string;
  ai_provider?: string;
  createdAt: string;
  updatedAt: string;
}

// ==================== API FUNCTIONS ====================

/**
 * Get complete student response data for a user
 */
export const getStudentResponse = async (userId: string) => {
  return getApi(`/user/student-response/get-student-response/${userId}`);
};

// ==================== PERSONAL BACKGROUND ====================

export const createOrUpdatePersonalBackground = async (data: PersonalBackgroundData) => {
  return postApi('/user/student-response/personal-background', data);
};

// ==================== ACADEMICS ====================

/**
 * Get academic data for a user
 */
export const getAcademics = async (userId: string) => {
  return getApi(`/academics/user/${userId}`);
};

/**
 * Create new academic record
 */
export const createAcademics = async (data: AcademicData) => {
  return postApi('/academics', data);
};

/**
 * Update existing academic record
 */
export const updateAcademics = async (id: string, data: AcademicData) => {
  return putApi(`/academics/${id}`, data);
};

// ==================== EXTRACURRICULARS ====================

// Clubs
export const createClub = async (data: ClubData) => {
  return postApi('/clubs', data);
};

export const updateClub = async (id: string, data: ClubData) => {
  return putApi(`/clubs/${id}`, data);
};

export const deleteClub = async (id: string, user_id: string) => {
  return deleteApi(`/clubs/${id}`, { user_id });
};

// Competitions
export const createCompetition = async (data: CompetitionData) => {
  return postApi('/user/student-response/create-competition', data);
};

export const updateCompetition = async (id: string, data: CompetitionData) => {
  return postApi(`/user/student-response/update-competition/${id}`, data);
};

export const deleteCompetition = async (id: string, user_id: string) => {
  return deleteApi(`/user/student-response/delete-competition/${id}`, { user_id });
};

// Internships
export const createInternship = async (data: InternshipData) => {
  return postApi('/user/student-response/create-internship', data);
};

export const updateInternship = async (id: string, data: InternshipData) => {
  return postApi(`/user/student-response/update-internship/${id}`, data);
};

export const deleteInternship = async (id: string, user_id: string) => {
  return deleteApi(`/user/student-response/delete-internship/${id}`, { user_id });
};

// Community Service
export const createCommunityService = async (data: CommunityServiceData) => {
  return postApi('/services', data);
};

export const updateCommunityService = async (id: string, data: CommunityServiceData) => {
  return putApi(`/services/${id}`, data);
};

export const deleteCommunityService = async (id: string, user_id: string) => {
  return deleteApi(`/services/${id}`, { user_id });
};

// Sports
export const createSport = async (data: SportData) => {
  return postApi('/sports', data);
};

export const updateSport = async (id: string, data: SportData) => {
  return putApi(`/sports/${id}`, data);
};

export const deleteSport = async (id: string, user_id: string) => {
  return deleteApi(`/sports/${id}`, { user_id });
};

// ==================== PROJECTS ====================

export const createProject = async (data: ProjectData) => {
  return postApi('/projects', data);
};

export const updateProject = async (id: string, data: ProjectData) => {
  return putApi(`/projects/${id}`, data);
};

export const deleteProject = async (id: string, user_id: string) => {
  return deleteApi(`/projects/${id}`, { user_id });
};

// ==================== SOCIAL VALIDATION ====================

export const createSocialValidation = async (data: SocialData) => {
  return postApi('/user/student-response/create-social', data);
};

// ==================== SCORING ====================

/**
 * Generate ScoreV2 for a user
 * Triggers comprehensive score calculation on the backend
 */
export const generateScoreV2 = async (userId: string): Promise<ScoreV2Result> => {
  return await postApi<ScoreV2Result>('/scoreV2', { userId });
};

export const getScoreV2 = async (userId: string): Promise<ScoreV2Result> => {
  return await getApi<ScoreV2Result>(`/scoreV2/${userId}`);
};

export const regenerateScoreV2 = async (userId: string): Promise<ScoreV2Result> => {
  return await putApi<ScoreV2Result>(`/scoreV2/regenerate/${userId}`, {});
};
