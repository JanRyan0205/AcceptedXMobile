import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Building2, Mail, Bookmark } from 'lucide-react-native';
import { OutreachItem } from '../types';

interface OutreachCardProps {
  item: OutreachItem;
  onPress: () => void;
  onBookmark: () => void;
}

export default function OutreachCard({ item, onPress, onBookmark }: OutreachCardProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      className="bg-white rounded-xl p-4 mb-3 border border-gray-200 shadow-sm"
    >
      {/* Header with position and bookmark */}
      <View className="flex-row items-start justify-between mb-2">
        <View className="flex-1">
          <View className="bg-blue-100 self-start px-3 py-1 rounded-full mb-2">
            <Text className="text-xs font-semibold text-blue-700">{item.position}</Text>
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
      <Text className="text-lg font-bold text-gray-900 mb-1" numberOfLines={1}>
        {item.name}
      </Text>

      {/* Institution */}
      <View className="flex-row items-center mb-2">
        <Building2 size={14} color="#6B7280" />
        <Text className="text-sm text-gray-700 ml-2 flex-1" numberOfLines={1}>
          {item.institution}
        </Text>
      </View>

      {/* Department */}
      {item.department && (
        <Text className="text-sm text-gray-600 mb-2" numberOfLines={1}>
          {item.department}
        </Text>
      )}

      {/* Bio */}
      {item.bio && (
        <Text className="text-sm text-gray-600 mb-3" numberOfLines={3}>
          {item.bio}
        </Text>
      )}

      {/* Research Focus */}
      {item.researchFocus && (
        <View className="flex-row items-start mt-2">
          <View className="bg-teal-50 px-3 py-1.5 rounded-lg">
            <Text className="text-xs text-teal-700" numberOfLines={2}>
              {item.researchFocus}
            </Text>
          </View>
        </View>
      )}

      {/* Contact */}
      {item.email && (
        <View className="flex-row items-center mt-3 pt-3 border-t border-gray-100">
          <Mail size={14} color="#6B7280" />
          <Text className="text-xs text-gray-600 ml-2" numberOfLines={1}>
            {item.email}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
}
