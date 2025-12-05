import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, Modal, StyleSheet } from 'react-native';
import { ChevronDown } from 'lucide-react-native';

interface FilterDropdownProps {
  label: string;
  value: string;
  options: string[];
  onValueChange: (value: string) => void;
  placeholder?: string;
}

export default function FilterDropdown({
  label,
  value,
  options,
  onValueChange,
  placeholder = 'All',
}: FilterDropdownProps) {
  const [isOpen, setIsOpen] = React.useState(false);

  const displayValue = value || placeholder;

  const handleSelect = (option: string) => {
    onValueChange(option);
    setIsOpen(false);
  };

  return (
    <View className="flex-1 min-w-[140px]">
      <TouchableOpacity
        onPress={() => setIsOpen(true)}
        className="flex-row items-center justify-between px-4 py-3 bg-white rounded-lg border border-gray-300"
        style={styles.dropdown}
      >
        <Text
          className={`text-sm ${value ? 'text-gray-900' : 'text-gray-500'}`}
          numberOfLines={1}
        >
          {displayValue}
        </Text>
        <ChevronDown size={16} color="#6B7280" />
      </TouchableOpacity>

      <Modal
        visible={isOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setIsOpen(false)}
      >
        <TouchableOpacity
          activeOpacity={1}
          onPress={() => setIsOpen(false)}
          className="flex-1 bg-black/50 justify-center items-center"
        >
          <View className="bg-white rounded-2xl w-[85%] max-h-[60%] overflow-hidden">
            <View className="px-4 py-3 border-b border-gray-200">
              <Text className="text-lg font-semibold text-gray-900">{label}</Text>
            </View>

            <ScrollView className="max-h-80">
              <TouchableOpacity
                onPress={() => handleSelect('')}
                className="px-4 py-3 border-b border-gray-100"
              >
                <Text className={`text-base ${!value ? 'text-teal-600 font-semibold' : 'text-gray-700'}`}>
                  {placeholder}
                </Text>
              </TouchableOpacity>

              {options.map((option, index) => (
                <TouchableOpacity
                  key={index}
                  onPress={() => handleSelect(option)}
                  className="px-4 py-3 border-b border-gray-100"
                >
                  <Text
                    className={`text-base ${value === option ? 'text-teal-600 font-semibold' : 'text-gray-700'}`}
                  >
                    {option}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <TouchableOpacity
              onPress={() => setIsOpen(false)}
              className="px-4 py-3 bg-gray-50"
            >
              <Text className="text-center text-base font-medium text-gray-600">Close</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  dropdown: {
    minHeight: 40,
  },
});
