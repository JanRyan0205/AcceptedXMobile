import React, { useState, useEffect } from 'react';
import { View, TextInput, TouchableOpacity } from 'react-native';
import { Bookmark } from 'lucide-react-native';
import { SEARCH_DEBOUNCE_DELAY } from '../constants';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  showBookmark?: boolean;
  onBookmarkPress?: () => void;
}

export default function SearchBar({
  value,
  onChangeText,
  placeholder = 'Search...',
  showBookmark = true,
  onBookmarkPress,
}: SearchBarProps) {
  const [localValue, setLocalValue] = useState(value);

  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  useEffect(() => {
    const timer = setTimeout(() => {
      onChangeText(localValue);
    }, SEARCH_DEBOUNCE_DELAY);

    return () => clearTimeout(timer);
  }, [localValue]);

  return (
    <View className="flex-row items-center bg-white rounded-xl px-5 py-4 border border-gray-300 shadow-sm">
      <TextInput
        value={localValue}
        onChangeText={setLocalValue}
        placeholder={placeholder}
        placeholderTextColor="#9CA3AF"
        className="flex-1 text-base text-gray-900"
      />
      {showBookmark && (
        <TouchableOpacity onPress={onBookmarkPress} className="ml-3">
          <Bookmark size={22} color="#14b8a6" />
        </TouchableOpacity>
      )}
    </View>
  );
}
