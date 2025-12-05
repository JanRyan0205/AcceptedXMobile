import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Calendar, MapPin, Bookmark } from 'lucide-react-native';
import { SocialValidationItem } from '../types';

interface SocialValidationCardProps {
  item: SocialValidationItem;
  onPress: () => void;
  onBookmark: () => void;
}

export default function SocialValidationCard({ item, onPress, onBookmark }: SocialValidationCardProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      className="bg-white rounded-xl p-4 mb-3 border border-gray-200 shadow-sm"
    >
      {/* Header with type and bookmark */}
      <View className="flex-row items-start justify-between mb-2">
        <View className="flex-1">
          <View className="bg-pink-100 self-start px-3 py-1 rounded-full mb-2">
            <Text className="text-xs font-semibold text-pink-700">{item.type}</Text>
          </View>
        </View>
        <TouchableOpacity onPress={onBookmark} className="ml-2">
          <Bookmark
            size={22}
            color={item.isBookmarked ? '#14b8a6' : '#9CA3AF'}
            fill={item.isBookmarked ? '#14b8a6' : 'transparent'}
          />
        </TouchableOpacity>
      </View>

      {/* Title */}
      <Text className="text-lg font-bold text-gray-900 mb-2" numberOfLines={2}>
        {item.title}
      </Text>

      {/* Organization */}
      {item.organization && (
        <Text className="text-sm font-medium text-gray-700 mb-2" numberOfLines={1}>
          {item.organization}
        </Text>
      )}

      {/* Description */}
      {item.description && (
        <Text className="text-sm text-gray-600 mb-3" numberOfLines={3}>
          {item.description}
        </Text>
      )}

      {/* Metadata row */}
      <View className="flex-row flex-wrap gap-3">
        {/* Location */}
        {item.location && (
          <View className="flex-row items-center">
            <MapPin size={12} color="#6B7280" />
            <Text className="text-xs text-gray-600 ml-1">{item.location}</Text>
          </View>
        )}

        {/* Date */}
        {item.date && (
          <View className="flex-row items-center">
            <Calendar size={12} color="#6B7280" />
            <Text className="text-xs text-gray-600 ml-1">{item.date}</Text>
          </View>
        )}

        {/* Major */}
        {item.major && (
          <View className="bg-purple-50 px-3 py-1 rounded-full">
            <Text className="text-xs text-purple-700">{item.major}</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}
