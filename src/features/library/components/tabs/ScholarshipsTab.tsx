import React, { useState, useMemo } from 'react';
import { View, Text, FlatList, ActivityIndicator, TouchableOpacity, RefreshControl } from 'react-native';
import { FilterState, ScholarshipItem } from '../../types';
import { useScholarshipInfiniteQuery, useScholarshipFilters, useToggleBookmark } from '../../hooks/useLibraryQuery';
import ScholarshipCard from '../ScholarshipCard';
import SearchBar from '../SearchBar';
import FilterDropdown from '../FilterDropdown';
import { SCHOLARSHIP_TYPES, LOCATION_MODES, ITEMS_PER_PAGE } from '../../constants';

interface ScholarshipsTabProps {
  onItemPress: (item: ScholarshipItem) => void;
}

export default function ScholarshipsTab({ onItemPress }: ScholarshipsTabProps) {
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
  } = useScholarshipInfiniteQuery(filters, ITEMS_PER_PAGE);

  // Fetch filter options with caching
  const { data: filterOptions } = useScholarshipFilters();

  // Use bookmark toggle mutation
  const { toggleBookmark } = useToggleBookmark();

  // Flatten paginated data
  const items = useMemo(() => {
    return data?.pages.flatMap(page => page.data) ?? [];
  }, [data]);

  const handleBookmark = async (item: ScholarshipItem) => {
    try {
      await toggleBookmark(item, 'scholarship');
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

  const hasActiveFilters = filters.type || filters.major || filters.level;

  return (
    <View className="flex-1 bg-gray-50">
      <View className="px-4 pt-4 pb-2 bg-white border-b border-gray-200">
        <SearchBar
          value={filters.search}
          onChangeText={(text) => updateFilter('search', text)}
          placeholder="Search for scholarships by name or major"
        />
      </View>

      <View className="px-4 py-3 bg-white border-b border-gray-200">
        <View className="flex-row flex-wrap gap-2 mb-3">
          <FilterDropdown
            label="Type"
            value={filters.type}
            options={SCHOLARSHIP_TYPES}
            onValueChange={(value) => updateFilter('type', value)}
            placeholder="All Types"
          />
          <FilterDropdown
            label="Modality"
            value={filters.level}
            options={LOCATION_MODES}
            onValueChange={(value) => updateFilter('level', value)}
            placeholder="All Modalities"
          />
          <FilterDropdown
            label="Major"
            value={filters.major}
            options={filterOptions?.majors || []}
            onValueChange={(value) => updateFilter('major', value)}
            placeholder="All Majors"
          />
        </View>

        {hasActiveFilters && (
          <TouchableOpacity onPress={clearFilters} className="self-start">
            <Text className="text-sm font-medium text-teal-600">Clear all filters</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Error state */}
      {error && (
        <View className="px-4 py-3 bg-red-50 border-b border-red-200">
          <Text className="text-red-600 text-sm">Error loading items. Pull to refresh.</Text>
        </View>
      )}

      <FlatList
        data={items}
        keyExtractor={(item) => item._id}
        renderItem={({ item }) => (
          <ScholarshipCard
            item={item}
            onPress={() => onItemPress(item)}
            onBookmark={() => handleBookmark(item)}
          />
        )}
        contentContainerStyle={{ padding: 16 }}
        ListEmptyComponent={
          !isLoading && !isFetching ? (
            <View className="items-center justify-center py-12">
              <Text className="text-gray-500 text-base">No scholarships found</Text>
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
    </View>
  );
}
