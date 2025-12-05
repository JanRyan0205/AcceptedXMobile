// Library Types for React Native
export type TabValue = 'extracurriculars' | 'outreach' | 'social-validation' | 'scholarships';

export type ViewType = 'list' | 'detail';

export interface FilterState {
  // Common filters
  type: string;
  major: string;
  level: string;
  location: string;
  state: string;
  search: string;
  bookmarked: boolean;

  // Outreach-specific
  institution?: string;
  department?: string;
  position?: string;
  research_focus?: string;
  education_background?: string;
}

export interface LibraryItem {
  _id: string;
  competition?: string;
  title?: string;
  description: string;
  deadline?: string;
  eventDate?: string;
  location: string;
  street?: string[];
  city?: string[];
  state?: string[];
  zipcode?: string;
  country?: string;
  requirements?: string;
  level?: string;
  type: string;
  selectivity?: string;
  major?: string;
  isBookmarked?: boolean;
  bookmarkId?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface OutreachItem {
  _id: string;
  name: string;
  position: string;
  institution: string;
  department?: string;
  email?: string;
  phone?: string;
  researchFocus?: string;
  educationBackground?: string;
  bio?: string;
  website?: string;
  isBookmarked?: boolean;
  bookmarkId?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface SocialValidationItem {
  _id: string;
  title: string;
  type: string;
  description: string;
  organization?: string;
  location?: string;
  date?: string;
  major?: string;
  url?: string;
  isBookmarked?: boolean;
  bookmarkId?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ScholarshipItem {
  _id: string;
  name: string;
  type: string;
  amount?: string;
  deadline?: string;
  description: string;
  requirements?: string;
  major?: string;
  level?: string;
  location?: string;
  url?: string;
  isBookmarked?: boolean;
  bookmarkId?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface PaginationData {
  currentPage: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
  nextPage: number | null;
  prevPage: number | null;
}

export interface LibraryResponse<T> {
  data: T[];
  pagination: PaginationData;
}

export interface Tab {
  value: TabValue;
  label: string;
  icon: string;
  restricted: boolean;
}
