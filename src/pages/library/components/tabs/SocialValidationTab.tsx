import React, { useState, useMemo } from 'react';
import { View, Text, FlatList, ActivityIndicator, RefreshControl } from 'react-native';
import { FilterState, SocialValidationItem } from '../../types';
import { useSocialValidationInfiniteQuery, useSocialValidationFilters, useToggleBookmark } from '../../hooks/useLibraryQuery';
import SocialValidationCard from '../SocialValidationCard';
import LibrarySearchSection from '../LibrarySearchSection';
import FilterDropdown from '../FilterDropdown';
import { SOCIAL_VALIDATION_TYPES, ITEMS_PER_PAGE } from '../../constants';

interface SocialValidationTabProps {
  onItemPress: (item: SocialValidationItem) => void;
}

export default function SocialValidationTab({ onItemPress }: SocialValidationTabProps) {
  const [filters, setFilters] = useState<FilterState>({
    type: '',
    major: '',
    level: '',
    location: '',
    state: '',
    search: '',
    bookmarked: false,
  });

  // Use TanStack Query for fetching data
  const {
    data,
    isLoading,
    isFetching,
    isRefetching,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    refetch,
    error,
  } = useSocialValidationInfiniteQuery(filters, ITEMS_PER_PAGE);

  // Fetch filter options with caching
  const { data: filterOptions } = useSocialValidationFilters();

  // Use bookmark toggle mutation
  const { toggleBookmark } = useToggleBookmark();

  // Flatten paginated data
  const items = useMemo(() => {
    return data?.pages.flatMap(page => page.data) ?? [];
  }, [data]);

  const handleBookmark = async (item: SocialValidationItem) => {
    try {
      await toggleBookmark(item, 'social-validation');
    } catch (error) {
      console.error('Error toggling bookmark:', error);
    }
  };

  const updateFilter = (key: keyof FilterState, value: string | boolean) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({
      type: '',
      major: '',
      level: '',
      location: '',
      state: '',
      search: '',
      bookmarked: false,
    });
  };

  const handleLoadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  const handleRefresh = () => {
    refetch();
  };

  const hasActiveFilters = filters.type || filters.major || filters.location;
  const hasSearchOrFilters = filters.search || hasActiveFilters || filters.bookmarked;

  return (
    <View className="flex-1 bg-white">
      {/* Centered container when no search */}
      <View className={hasSearchOrFilters ? '' : 'flex-1 justify-center'}>
        {/* Search Section */}
        <LibrarySearchSection
          title="social validation"
          searchValue={filters.search}
          onSearchChange={(text) => updateFilter('search', text)}
          placeholder="Search for events by title"
          onBookmarkPress={() => updateFilter('bookmarked', !filters.bookmarked)}
        />

        {/* Filters */}
        <View className="px-6 py-4 bg-white">
          <View className="flex-row flex-wrap gap-2">
            <FilterDropdown
              label="Type"
              value={filters.type}
              options={SOCIAL_VALIDATION_TYPES}
              onValueChange={(value) => updateFilter('type', value)}
              placeholder="All Types"
            />
            <FilterDropdown
              label="Major"
              value={filters.major}
              options={filterOptions?.majors || []}
              onValueChange={(value) => updateFilter('major', value)}
              placeholder="All Majors"
            />
          </View>

          <View className="flex-row flex-wrap gap-2 mt-2">
            <FilterDropdown
              label="Location"
              value={filters.location}
              options={filterOptions?.locations || []}
              onValueChange={(value) => updateFilter('location', value)}
              placeholder="All Locations"
            />
          </View>
        </View>
      </View>

      {/* Error state */}
      {hasSearchOrFilters && error && (
        <View className="px-4 py-3 bg-red-50 border-b border-red-200">
          <Text className="text-red-600 text-sm">Error loading items. Pull to refresh.</Text>
        </View>
      )}

      {/* List - Only show when there's a search query or active filters */}
      {hasSearchOrFilters && (
        <FlatList
        data={items}
        keyExtractor={(item) => item._id}
        renderItem={({ item }) => (
          <SocialValidationCard
            item={item}
            onPress={() => onItemPress(item)}
            onBookmark={() => handleBookmark(item)}
          />
        )}
        contentContainerStyle={{ padding: 16 }}
        ListEmptyComponent={
          !isLoading && !isFetching ? (
            <View className="items-center justify-center py-12">
              <Text className="text-gray-500 text-base">No social validation opportunities found</Text>
              <Text className="text-gray-400 text-sm mt-2">Try adjusting your filters</Text>
            </View>
          ) : null
        }
        ListFooterComponent={
          (isFetchingNextPage || (isLoading && !isRefetching)) ? (
            <View className="py-4">
              <ActivityIndicator size="small" color="#14b8a6" />
            </View>
          ) : null
        }
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={handleRefresh}
            tintColor="#14b8a6"
          />
        }
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
      />
      )}
    </View>
  );
}
