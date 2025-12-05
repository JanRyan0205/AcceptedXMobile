// Score V2 Types - mirroring backend ScoreV2 model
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

export interface ApiResponse<T> {
  response: 'success' | 'error';
  message: string;
  responseVal: number;
  data: T;
}

// Application Form Step Data Types
export interface PersonalBackgroundData {
  grade: string;
  graduation_year: string;
  country: string;
  state: string;
  city: string;
  family_income: string;
  major_study_interested: string;
  hobbies: string[];
  sustainable_development_goals: string[];
}

export interface AcademicData {
  gpa: string;
  ap_courses?: string[];
  honor_courses?: string[];
  ib_courses?: string[];
  sat_score?: number;
  act_score?: number;
  psat_score?: number;
}

export interface ExtracurricularData {
  clubs: Array<{
    name: string;
    role: string;
    description: string;
  }>;
  competitions: Array<{
    name: string;
    award: string;
    description: string;
  }>;
  leadership_roles: Array<{
    title: string;
    organization: string;
    description: string;
  }>;
}

export interface ProjectData {
  passion_projects: Array<{
    title: string;
    description: string;
    relevance: string;
  }>;
  research_work: Array<{
    title: string;
    description: string;
    relevance: string;
  }>;
}

export interface SocialValidationData {
  featured_media: Array<{
    title: string;
    source: string;
    url: string;
  }>;
  speaking_invitations: Array<{
    event: string;
    topic: string;
    date: string;
  }>;
  portfolio_links: {
    website?: string;
    github?: string;
    youtube?: string;
    blog?: string;
  };
}

export interface StepRef {
  validateAndSubmit: () => Promise<boolean | string>;
  validate?: () => string | boolean;
}
