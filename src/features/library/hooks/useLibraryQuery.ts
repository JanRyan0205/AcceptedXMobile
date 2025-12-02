import { useQuery, useMutation, useQueryClient, useInfiniteQuery } from '@tanstack/react-query';
import {
  libraryApi,
  outreachApi,
  socialValidationApi,
  scholarshipApi,
  bookmarkApi,
} from '../services/libraryApi';
import { FilterState, LibraryItem, OutreachItem, SocialValidationItem, ScholarshipItem } from '../types';

// Query keys factory for better organization and type safety
export const libraryKeys = {
  all: ['library'] as const,
  lists: () => [...libraryKeys.all, 'list'] as const,
  list: (filters: FilterState) => [...libraryKeys.lists(), filters] as const,
  details: () => [...libraryKeys.all, 'detail'] as const,
  detail: (id: string) => [...libraryKeys.details(), id] as const,
};

export const outreachKeys = {
  all: ['outreach'] as const,
  lists: () => [...outreachKeys.all, 'list'] as const,
  list: (filters: FilterState) => [...outreachKeys.lists(), filters] as const,
  filters: () => [...outreachKeys.all, 'filters'] as const,
};

export const socialValidationKeys = {
  all: ['socialValidation'] as const,
  lists: () => [...socialValidationKeys.all, 'list'] as const,
  list: (filters: FilterState) => [...socialValidationKeys.lists(), filters] as const,
  filters: () => [...socialValidationKeys.all, 'filters'] as const,
};

export const scholarshipKeys = {
  all: ['scholarship'] as const,
  lists: () => [...scholarshipKeys.all, 'list'] as const,
  list: (filters: FilterState) => [...scholarshipKeys.lists(), filters] as const,
  filters: () => [...scholarshipKeys.all, 'filters'] as const,
};

export const bookmarkKeys = {
  all: ['bookmarks'] as const,
  count: (itemType: string) => [...bookmarkKeys.all, 'count', itemType] as const,
};

// ============ LIBRARY (EXTRACURRICULARS) HOOKS ============

/**
 * Infinite query hook for library items with pagination
 * Provides automatic pagination, caching, and background refetching
 */
export function useLibraryInfiniteQuery(filters: FilterState, limit: number = 20) {
  return useInfiniteQuery({
    queryKey: libraryKeys.list(filters),
    queryFn: ({ pageParam = 1 }) => libraryApi.getLibraryItems(filters, pageParam, limit),
    getNextPageParam: (lastPage) => {
      return lastPage.pagination.hasNextPage ? lastPage.pagination.currentPage + 1 : undefined;
    },
    initialPageParam: 1,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

/**
 * Standard query hook for library items (single page)
 */
export function useLibraryQuery(filters: FilterState, page: number = 1, limit: number = 20) {
  return useQuery({
    queryKey: [...libraryKeys.list(filters), page],
    queryFn: () => libraryApi.getLibraryItems(filters, page, limit),
    staleTime: 5 * 60 * 1000,
  });
}

// ============ OUTREACH HOOKS ============

/**
 * Infinite query hook for outreach contacts
 */
export function useOutreachInfiniteQuery(filters: FilterState, limit: number = 20) {
  return useInfiniteQuery({
    queryKey: outreachKeys.list(filters),
    queryFn: ({ pageParam = 1 }) => outreachApi.getOutreachContacts(filters, pageParam, limit),
    getNextPageParam: (lastPage) => {
      return lastPage.pagination.hasNextPage ? lastPage.pagination.currentPage + 1 : undefined;
    },
    initialPageParam: 1,
    staleTime: 5 * 60 * 1000,
  });
}

/**
 * Query hook for outreach filter options
 */
export function useOutreachFilters() {
  return useQuery({
    queryKey: outreachKeys.filters(),
    queryFn: () => outreachApi.getFilterOptions(),
    staleTime: 15 * 60 * 1000, // 15 minutes (filters change rarely)
  });
}

// ============ SOCIAL VALIDATION HOOKS ============

/**
 * Infinite query hook for social validation items
 */
export function useSocialValidationInfiniteQuery(filters: FilterState, limit: number = 20) {
  return useInfiniteQuery({
    queryKey: socialValidationKeys.list(filters),
    queryFn: ({ pageParam = 1 }) => socialValidationApi.getSocialValidations(filters, pageParam, limit),
    getNextPageParam: (lastPage) => {
      return lastPage.pagination.hasNextPage ? lastPage.pagination.currentPage + 1 : undefined;
    },
    initialPageParam: 1,
    staleTime: 5 * 60 * 1000,
  });
}

/**
 * Query hook for social validation filter options
 */
export function useSocialValidationFilters() {
  return useQuery({
    queryKey: socialValidationKeys.filters(),
    queryFn: () => socialValidationApi.getFilterOptions(),
    staleTime: 15 * 60 * 1000,
  });
}

// ============ SCHOLARSHIP HOOKS ============

/**
 * Infinite query hook for scholarships
 */
export function useScholarshipInfiniteQuery(filters: FilterState, limit: number = 20) {
  return useInfiniteQuery({
    queryKey: scholarshipKeys.list(filters),
    queryFn: ({ pageParam = 1 }) => scholarshipApi.getScholarships(filters, pageParam, limit),
    getNextPageParam: (lastPage) => {
      return lastPage.pagination.hasNextPage ? lastPage.pagination.currentPage + 1 : undefined;
    },
    initialPageParam: 1,
    staleTime: 5 * 60 * 1000,
  });
}

/**
 * Query hook for scholarship filter options
 */
export function useScholarshipFilters() {
  return useQuery({
    queryKey: scholarshipKeys.filters(),
    queryFn: () => scholarshipApi.getFilterOptions(),
    staleTime: 15 * 60 * 1000,
  });
}

// ============ BOOKMARK HOOKS ============

/**
 * Mutation hook for adding a bookmark
 * Automatically invalidates relevant queries on success
 */
export function useAddBookmark() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ itemId, itemType }: { itemId: string; itemType: 'library' | 'outreach' | 'social-validation' | 'scholarship' }) =>
      bookmarkApi.addBookmark(itemId, itemType),
    onSuccess: (_, variables) => {
      // Invalidate all queries for the specific item type
      if (variables.itemType === 'library') {
        queryClient.invalidateQueries({ queryKey: libraryKeys.lists() });
      } else if (variables.itemType === 'outreach') {
        queryClient.invalidateQueries({ queryKey: outreachKeys.lists() });
      } else if (variables.itemType === 'social-validation') {
        queryClient.invalidateQueries({ queryKey: socialValidationKeys.lists() });
      } else if (variables.itemType === 'scholarship') {
        queryClient.invalidateQueries({ queryKey: scholarshipKeys.lists() });
      }
      // Invalidate bookmark count
      queryClient.invalidateQueries({ queryKey: bookmarkKeys.count(variables.itemType) });
    },
  });
}

/**
 * Mutation hook for removing a bookmark
 * Automatically invalidates relevant queries on success
 */
export function useRemoveBookmark() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ bookmarkId, itemType }: { bookmarkId: string; itemType: 'library' | 'outreach' | 'social-validation' | 'scholarship' }) =>
      bookmarkApi.removeBookmark(bookmarkId),
    onSuccess: (_, variables) => {
      // Invalidate all queries for the specific item type
      if (variables.itemType === 'library') {
        queryClient.invalidateQueries({ queryKey: libraryKeys.lists() });
      } else if (variables.itemType === 'outreach') {
        queryClient.invalidateQueries({ queryKey: outreachKeys.lists() });
      } else if (variables.itemType === 'social-validation') {
        queryClient.invalidateQueries({ queryKey: socialValidationKeys.lists() });
      } else if (variables.itemType === 'scholarship') {
        queryClient.invalidateQueries({ queryKey: scholarshipKeys.lists() });
      }
      // Invalidate bookmark count
      queryClient.invalidateQueries({ queryKey: bookmarkKeys.count(variables.itemType) });
    },
  });
}

/**
 * Query hook for bookmark count
 */
export function useBookmarkCount(itemType: string) {
  return useQuery({
    queryKey: bookmarkKeys.count(itemType),
    queryFn: () => bookmarkApi.getBookmarkCount(itemType),
    staleTime: 5 * 60 * 1000,
  });
}

/**
 * Combined bookmark toggle mutation
 * Handles both adding and removing bookmarks
 */
export function useToggleBookmark() {
  const addBookmark = useAddBookmark();
  const removeBookmark = useRemoveBookmark();

  return {
    toggleBookmark: async (
      item: LibraryItem | OutreachItem | SocialValidationItem | ScholarshipItem,
      itemType: 'library' | 'outreach' | 'social-validation' | 'scholarship'
    ) => {
      if (item.isBookmarked && item.bookmarkId) {
        return removeBookmark.mutateAsync({ bookmarkId: item.bookmarkId, itemType });
      } else {
        return addBookmark.mutateAsync({ itemId: item._id, itemType });
      }
    },
    isLoading: addBookmark.isPending || removeBookmark.isPending,
    isError: addBookmark.isError || removeBookmark.isError,
    error: addBookmark.error || removeBookmark.error,
  };
}
