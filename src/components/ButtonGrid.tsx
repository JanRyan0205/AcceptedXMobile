import React from 'react';
import { View, TouchableOpacity, Text, Dimensions } from 'react-native';

interface ButtonGridProps {
  options: string[];
  selectedValue: string;
  onSelect: (value: string) => void;
  columns?: number;
  gap?: number;
}

export default function ButtonGrid({
  options,
  selectedValue,
  onSelect,
  columns = 2,
  gap = 2,
}: ButtonGridProps) {
  const screenWidth = Dimensions.get('window').width;
  const containerPadding = 48; // px-6 on both sides = 24px * 2
  const availableWidth = screenWidth - containerPadding;
  const gapValue = gap * 4; // gap-2 = 8px
  const totalGapWidth = gapValue * (columns - 1);
  const buttonWidth = (availableWidth - totalGapWidth) / columns;

  return (
    <View
      style={{
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: gapValue,
      }}
    >
      {options.map((option) => {
        const isSelected = selectedValue === option;
        return (
          <TouchableOpacity
            key={option}
            onPress={() => onSelect(option)}
            style={{
              width: buttonWidth,
              paddingHorizontal: 8,
              paddingVertical: 12,
              borderRadius: 8,
              borderWidth: 2,
              borderColor: isSelected ? '#3b82f6' : '#e5e7eb',
              backgroundColor: isSelected ? '#dbeafe' : '#ffffff',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text
              style={{
                fontSize: 13,
                fontWeight: '500',
                textAlign: 'center',
                color: isSelected ? '#1e40af' : '#374151',
              }}
              numberOfLines={1}
            >
              {option}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}
