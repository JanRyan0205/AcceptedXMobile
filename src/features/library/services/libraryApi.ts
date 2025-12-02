import { getApi, postApi, deleteApi } from '@/services/api';
import {
  LibraryItem,
  OutreachItem,
  SocialValidationItem,
  ScholarshipItem,
  LibraryResponse,
  FilterState
} from '../types';

// Helper function to build query string from filters
const buildQueryString = (filters: FilterState, page: number, limit: number): string => {
  const params = new URLSearchParams();

  params.append('page', page.toString());
  params.append('limit', limit.toString());

  if (filters.search) params.append('search', filters.search);
  if (filters.type) params.append('type', filters.type);
  if (filters.major) params.append('major', filters.major);
  if (filters.level) params.append('level', filters.level);
  if (filters.location) params.append('location', filters.location);
  if (filters.state) params.append('state', filters.state);
  if (filters.bookmarked) params.append('bookmarked', 'true');

  // Outreach-specific
  if (filters.institution) params.append('institution', filters.institution);
  if (filters.department) params.append('department', filters.department);
  if (filters.position) params.append('position', filters.position);
  if (filters.research_focus) params.append('research_focus', filters.research_focus);
  if (filters.education_background) params.append('education_background', filters.education_background);

  return params.toString();
};

// Extracurriculars API
export const libraryApi = {
  // Get all extracurriculars with filters
  getLibraryItems: async (filters: FilterState, page: number = 1, limit: number = 20) => {
    const queryString = buildQueryString(filters, page, limit);
    const response = await getApi<LibraryResponse<LibraryItem>>(`/accepted-library?${queryString}`);
    return response;
  },

  // Get specific category
  getCompetitions: async (filters: FilterState, page: number = 1, limit: number = 20) => {
    const queryString = buildQueryString(filters, page, limit);
    const response = await getApi<LibraryResponse<LibraryItem>>(`/accepted-library/competitions?${queryString}`);
    return response;
  },

  getInternships: async (filters: FilterState, page: number = 1, limit: number = 20) => {
    const queryString = buildQueryString(filters, page, limit);
    const response = await getApi<LibraryResponse<LibraryItem>>(`/accepted-library/internships?${queryString}`);
    return response;
  },

  getAcademics: async (filters: FilterState, page: number = 1, limit: number = 20) => {
    const queryString = buildQueryString(filters, page, limit);
    const response = await getApi<LibraryResponse<LibraryItem>>(`/accepted-library/academics?${queryString}`);
    return response;
  },

  getClubs: async (filters: FilterState, page: number = 1, limit: number = 20) => {
    const queryString = buildQueryString(filters, page, limit);
    const response = await getApi<LibraryResponse<LibraryItem>>(`/accepted-library/clubs?${queryString}`);
    return response;
  },

  getCommunityService: async (filters: FilterState, page: number = 1, limit: number = 20) => {
    const queryString = buildQueryString(filters, page, limit);
    const response = await getApi<LibraryResponse<LibraryItem>>(`/accepted-library/community-service?${queryString}`);
    return response;
  },

  // Get recommended items
  getRecommended: async () => {
    const response = await getApi<LibraryResponse<LibraryItem>>('/accepted-library/recommended');
    return response;
  },
};

// Outreach API
export const outreachApi = {
  getOutreachContacts: async (filters: FilterState, page: number = 1, limit: number = 20) => {
    const queryString = buildQueryString(filters, page, limit);
    const response = await getApi<LibraryResponse<OutreachItem>>(`/outreach?${queryString}`);
    return response;
  },

  // Get filter options
  getFilterOptions: async () => {
    const response = await getApi<{ institutions: string[], departments: string[] }>('/outreach/filters');
    return response;
  },
};

// Social Validation API
export const socialValidationApi = {
  getSocialValidations: async (filters: FilterState, page: number = 1, limit: number = 20) => {
    const queryString = buildQueryString(filters, page, limit);
    const response = await getApi<LibraryResponse<SocialValidationItem>>(`/social-validation?${queryString}`);
    return response;
  },

  // Get filter options
  getFilterOptions: async () => {
    const response = await getApi<{ types: string[], majors: string[], locations: string[] }>('/social-validation/filters');
    return response;
  },
};

// Scholarship API
export const scholarshipApi = {
  getScholarships: async (filters: FilterState, page: number = 1, limit: number = 20) => {
    const queryString = buildQueryString(filters, page, limit);
    const response = await getApi<LibraryResponse<ScholarshipItem>>(`/scholarship?${queryString}`);
    return response;
  },

  // Get filter options
  getFilterOptions: async () => {
    const response = await getApi<{ majors: string[] }>('/scholarship/filters');
    return response;
  },
};

// Bookmark API
export const bookmarkApi = {
  addBookmark: async (itemId: string, itemType: 'library' | 'outreach' | 'social-validation' | 'scholarship') => {
    const response = await postApi('/bookmarks', { itemId, itemType });
    return response;
  },

  removeBookmark: async (bookmarkId: string) => {
    const response = await deleteApi(`/bookmarks/${bookmarkId}`);
    return response;
  },

  getBookmarkCount: async (itemType: string) => {
    const response = await getApi<{ count: number }>(`/bookmarks/count?itemType=${itemType}`);
    return response;
  },
};
