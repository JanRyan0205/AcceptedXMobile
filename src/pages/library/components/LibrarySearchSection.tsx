import React from 'react';
import { View, Text } from 'react-native';
import SearchBar from './SearchBar';

interface LibrarySearchSectionProps {
  title: string;
  searchValue: string;
  onSearchChange: (text: string) => void;
  placeholder: string;
  onBookmarkPress?: () => void;
}

export default function LibrarySearchSection({
  title,
  searchValue,
  onSearchChange,
  placeholder,
  onBookmarkPress,
}: LibrarySearchSectionProps) {
  return (
    <View className="px-6 pt-8 pb-6 bg-white">
      {/* Title */}
      <Text className="text-3xl text-center mb-8 font-light">
        Find <Text className="text-[#FF6B35] font-normal">{title}</Text>
      </Text>

      {/* Search Bar */}
      <View className="max-w-lg mx-auto w-full">
        <SearchBar
          value={searchValue}
          onChangeText={onSearchChange}
          placeholder={placeholder}
          showBookmark
          onBookmarkPress={onBookmarkPress}
        />
      </View>
    </View>
  );
}
