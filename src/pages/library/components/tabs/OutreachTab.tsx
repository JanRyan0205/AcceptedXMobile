import React, { useState, useMemo } from 'react';
import { View, Text, FlatList, ActivityIndicator, RefreshControl } from 'react-native';
import { FilterState, OutreachItem } from '../../types';
import { useOutreachInfiniteQuery, useOutreachFilters, useToggleBookmark } from '../../hooks/useLibraryQuery';
import OutreachCard from '../OutreachCard';
import LibrarySearchSection from '../LibrarySearchSection';
import FilterDropdown from '../FilterDropdown';
import { OUTREACH_POSITIONS, ITEMS_PER_PAGE } from '../../constants';

interface OutreachTabProps {
  onItemPress: (item: OutreachItem) => void;
}

export default function OutreachTab({ onItemPress }: OutreachTabProps) {
  const [filters, setFilters] = useState<FilterState>({
    type: '',
    major: '',
    level: '',
    location: '',
    state: '',
    search: '',
    bookmarked: false,
    position: '',
    institution: '',
    department: '',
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
  } = useOutreachInfiniteQuery(filters, ITEMS_PER_PAGE);

  // Fetch filter options with caching
  const { data: filterOptions } = useOutreachFilters();

  // Use bookmark toggle mutation
  const { toggleBookmark } = useToggleBookmark();

  // Flatten paginated data
  const items = useMemo(() => {
    return data?.pages.flatMap(page => page.data) ?? [];
  }, [data]);

  const handleBookmark = async (item: OutreachItem) => {
    try {
      await toggleBookmark(item, 'outreach');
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
      position: '',
      institution: '',
      department: '',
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

  const hasActiveFilters = filters.position || filters.institution || filters.department;
  const hasSearchOrFilters = filters.search || hasActiveFilters || filters.bookmarked;

  return (
    <View className="flex-1 bg-white">
      {/* Centered container when no search */}
      <View className={hasSearchOrFilters ? '' : 'flex-1 justify-center'}>
        {/* Search Section */}
        <LibrarySearchSection
          title="outreach contacts"
          searchValue={filters.search}
          onSearchChange={(text) => updateFilter('search', text)}
          placeholder="Search for outreach contacts by position"
          onBookmarkPress={() => updateFilter('bookmarked', !filters.bookmarked)}
        />

        {/* Filters */}
        <View className="px-6 py-4 bg-white">
          <View className="flex-row flex-wrap gap-2">
            <FilterDropdown
              label="Position"
              value={filters.position || ''}
              options={OUTREACH_POSITIONS}
              onValueChange={(value) => updateFilter('position', value)}
              placeholder="All Positions"
            />
            <FilterDropdown
              label="Institution"
              value={filters.institution || ''}
              options={filterOptions?.institutions || []}
              onValueChange={(value) => updateFilter('institution', value)}
              placeholder="All Institutions"
            />
          </View>

          <View className="flex-row flex-wrap gap-2 mt-2">
            <FilterDropdown
              label="Department"
              value={filters.department || ''}
              options={filterOptions?.departments || []}
              onValueChange={(value) => updateFilter('department', value)}
              placeholder="All Departments"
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
          <OutreachCard
            item={item}
            onPress={() => onItemPress(item)}
            onBookmark={() => handleBookmark(item)}
          />
        )}
        contentContainerStyle={{ padding: 16 }}
        ListEmptyComponent={
          !isLoading && !isFetching ? (
            <View className="items-center justify-center py-12">
              <Text className="text-gray-500 text-base">No outreach contacts found</Text>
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
