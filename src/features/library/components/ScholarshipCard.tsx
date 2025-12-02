import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { DollarSign, Calendar, Bookmark } from 'lucide-react-native';
import { ScholarshipItem } from '../types';

interface ScholarshipCardProps {
  item: ScholarshipItem;
  onPress: () => void;
  onBookmark: () => void;
}

export default function ScholarshipCard({ item, onPress, onBookmark }: ScholarshipCardProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      className="bg-white rounded-xl p-4 mb-3 border border-gray-200 shadow-sm"
    >
      {/* Header with type and bookmark */}
      <View className="flex-row items-start justify-between mb-2">
        <View className="flex-1">
          <View className="bg-amber-100 self-start px-3 py-1 rounded-full mb-2">
            <Text className="text-xs font-semibold text-amber-700">{item.type}</Text>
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

      {/* Name */}
      <Text className="text-lg font-bold text-gray-900 mb-2" numberOfLines={2}>
        {item.name}
      </Text>

      {/* Description */}
      {item.description && (
        <Text className="text-sm text-gray-600 mb-3" numberOfLines={3}>
          {item.description}
        </Text>
      )}

      {/* Metadata row */}
      <View className="flex-row flex-wrap gap-3 mb-3">
        {/* Amount */}
        {item.amount && (
          <View className="flex-row items-center bg-green-50 px-3 py-1.5 rounded-lg">
            <DollarSign size={14} color="#059669" />
            <Text className="text-sm font-semibold text-green-700 ml-1">{item.amount}</Text>
          </View>
        )}

        {/* Deadline */}
        {item.deadline && (
          <View className="flex-row items-center">
            <Calendar size={14} color="#6B7280" />
            <Text className="text-xs text-gray-600 ml-1">{item.deadline}</Text>
          </View>
        )}
      </View>

      {/* Major and Level */}
      <View className="flex-row flex-wrap gap-2">
        {item.major && (
          <View className="bg-purple-50 px-3 py-1 rounded-full">
            <Text className="text-xs text-purple-700">{item.major}</Text>
          </View>
        )}
        {item.level && (
          <View className="bg-teal-50 px-3 py-1 rounded-full">
            <Text className="text-xs text-teal-700">{item.level}</Text>
          </View>
        )}
        {item.location && (
          <View className="bg-blue-50 px-3 py-1 rounded-full">
            <Text className="text-xs text-blue-700">{item.location}</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}
