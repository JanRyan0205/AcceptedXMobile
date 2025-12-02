import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { MapPin, Calendar, Bookmark } from 'lucide-react-native';
import { LibraryItem } from '../types';

interface LibraryCardProps {
  item: LibraryItem;
  onPress: () => void;
  onBookmark: () => void;
}

export default function LibraryCard({ item, onPress, onBookmark }: LibraryCardProps) {
  const displayTitle = item.competition || item.title || 'Untitled';
  const displayLocation = Array.isArray(item.city) ? item.city.join(', ') : item.location;

  return (
    <TouchableOpacity
      onPress={onPress}
      className="bg-white rounded-xl p-4 mb-3 border border-gray-200 shadow-sm"
    >
      {/* Header with type badge and bookmark */}
      <View className="flex-row items-start justify-between mb-2">
        <View className="flex-1">
          {item.type && (
            <View className="bg-teal-100 self-start px-3 py-1 rounded-full mb-2">
              <Text className="text-xs font-semibold text-teal-700">{item.type}</Text>
            </View>
          )}
        </View>
        <TouchableOpacity
          onPress={onBookmark}
          className="ml-2"
        >
          <Bookmark
            size={22}
            color={item.isBookmarked ? '#14b8a6' : '#9CA3AF'}
            fill={item.isBookmarked ? '#14b8a6' : 'transparent'}
          />
        </TouchableOpacity>
      </View>

      {/* Title */}
      <Text className="text-lg font-bold text-gray-900 mb-2" numberOfLines={2}>
        {displayTitle}
      </Text>

      {/* Description */}
      {item.description && (
        <Text className="text-sm text-gray-600 mb-3" numberOfLines={3}>
          {item.description}
        </Text>
      )}

      {/* Metadata row */}
      <View className="flex-row flex-wrap gap-3">
        {/* Level */}
        {item.level && (
          <View className="flex-row items-center">
            <View className="w-2 h-2 rounded-full bg-teal-500 mr-2" />
            <Text className="text-xs text-gray-600 font-medium">{item.level}</Text>
          </View>
        )}

        {/* Major */}
        {item.major && (
          <View className="flex-row items-center">
            <View className="w-2 h-2 rounded-full bg-purple-500 mr-2" />
            <Text className="text-xs text-gray-600 font-medium">{item.major}</Text>
          </View>
        )}

        {/* Location */}
        {displayLocation && (
          <View className="flex-row items-center">
            <MapPin size={12} color="#6B7280" />
            <Text className="text-xs text-gray-600 ml-1">{displayLocation}</Text>
          </View>
        )}

        {/* Deadline */}
        {item.deadline && (
          <View className="flex-row items-center">
            <Calendar size={12} color="#6B7280" />
            <Text className="text-xs text-gray-600 ml-1">{item.deadline}</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}
