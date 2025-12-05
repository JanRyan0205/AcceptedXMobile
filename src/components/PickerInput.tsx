import React from 'react';
import { View, Platform } from 'react-native';
import { Picker as RNPicker } from '@react-native-picker/picker';
import FeatherIcon from 'react-native-vector-icons/Feather';

interface PickerInputProps {
  selectedValue?: string | number;
  onValueChange: (value: any) => void;
  children: React.ReactNode;
}

export default function PickerInput({
  selectedValue,
  onValueChange,
  children,
}: PickerInputProps) {
  const ChevronIcon = <FeatherIcon name="chevron-down" size={20} color="#6b7280" />;

  if (Platform.OS === 'ios') {
    return (
      <View className="relative">
        <View className="border border-gray-300 rounded-lg overflow-hidden">
          <RNPicker selectedValue={selectedValue} onValueChange={onValueChange}>
            {children}
          </RNPicker>
        </View>
        {/* Custom icon overlay for iOS */}
        <View
          className="absolute right-0 top-0 bottom-0 pr-3 items-center justify-center"
          pointerEvents="none"
        >
          {ChevronIcon}
        </View>
      </View>
    );
  }

  // Android: Use dropdownIcon prop
  return (
    <View className="border border-gray-300 rounded-lg">
      <RNPicker
        selectedValue={selectedValue}
        onValueChange={onValueChange}
        dropdownIconColor="#6b7280"
      >
        {children}
      </RNPicker>
    </View>
  );
}
