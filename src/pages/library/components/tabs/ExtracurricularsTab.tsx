import React, { useState, useMemo } from 'react';
import { View, Text, FlatList, ActivityIndicator, TouchableOpacity, RefreshControl } from 'react-native';
import { FilterState, LibraryItem } from '../../types';
import { useLibraryInfiniteQuery, useToggleBookmark } from '../../hooks/useLibraryQuery';
import LibraryCard from '../LibraryCard';
import LibrarySearchSection from '../LibrarySearchSection';
import FilterDropdown from '../FilterDropdown';
import { EXTRACURRICULAR_TYPES, EXTRACURRICULAR_LEVELS, LOCATION_MODES, US_STATES, ITEMS_PER_PAGE } from '../../constants';

interface ExtracurricularsTabProps {
  onItemPress: (item: LibraryItem) => void;
}

export default function ExtracurricularsTab({ onItemPress }: ExtracurricularsTabProps) {
  const [filters, setFilters] = useState<FilterState>({
    type: '',
    major: '',
    level: '',
    location: '',
    state: '',
    search: '',
    bookmarked: false,
  });

  // Use TanStack Query infinite query for automatic pagination and caching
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
  } = useLibraryInfiniteQuery(filters, ITEMS_PER_PAGE);

  // Use bookmark toggle mutation
  const { toggleBookmark, isLoading: isTogglingBookmark } = useToggleBookmark();

  // Flatten paginated data into a single array
  const items = useMemo(() => {
    return data?.pages.flatMap(page => page.data) ?? [];
  }, [data]);

  // Handle bookmark toggle
  const handleBookmark = async (item: LibraryItem) => {
    try {
      await toggleBookmark(item, 'library');
    } catch (error) {
      console.error('Error toggling bookmark:', error);
    }
  };

  // Handle filter change
  const updateFilter = (key: keyof FilterState, value: string | boolean) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  // Clear all filters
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

  // Handle load more (infinite scroll)
  const handleLoadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  // Handle refresh
  const handleRefresh = () => {
    refetch();
  };

  const hasActiveFilters = filters.type || filters.major || filters.level || filters.location || filters.state;
  const hasSearchOrFilters = filters.search || hasActiveFilters || filters.bookmarked;

  return (
    <View className="flex-1 bg-white">
      {/* Centered container when no search */}
      <View className={hasSearchOrFilters ? '' : 'flex-1 justify-center'}>
        {/* Search Section */}
        <LibrarySearchSection
          title="extracurriculars"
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
              options={EXTRACURRICULAR_TYPES}
              onValueChange={(value) => updateFilter('type', value)}
              placeholder="All Types"
            />
            <FilterDropdown
              label="Major"
              value={filters.major}
              options={US_STATES}
              onValueChange={(value) => updateFilter('major', value)}
              placeholder="All Majors"
            />
          </View>

          <View className="flex-row flex-wrap gap-2 mt-2">
            <FilterDropdown
              label="Level"
              value={filters.level}
              options={EXTRACURRICULAR_LEVELS}
              onValueChange={(value) => updateFilter('level', value)}
              placeholder="All Levels"
            />
            <FilterDropdown
              label="Location"
              value={filters.location}
              options={LOCATION_MODES}
              onValueChange={(value) => updateFilter('location', value)}
              placeholder="All Location"
            />
          </View>

          <View className="flex-row flex-wrap gap-2 mt-2">
            <FilterDropdown
              label="Mode"
              value={filters.state}
              options={LOCATION_MODES}
              onValueChange={(value) => updateFilter('state', value)}
              placeholder="All Modes"
            />
            <FilterDropdown
              label="Grade"
              value={filters.state}
              options={US_STATES}
              onValueChange={(value) => updateFilter('state', value)}
              placeholder="All Grade"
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
          <LibraryCard
            item={item}
            onPress={() => onItemPress(item)}
            onBookmark={() => handleBookmark(item)}
          />
        )}
        contentContainerStyle={{ padding: 16 }}
        ListEmptyComponent={
          !isLoading && !isFetching ? (
            <View className="items-center justify-center py-12">
              <Text className="text-gray-500 text-base">No extracurriculars found</Text>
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
