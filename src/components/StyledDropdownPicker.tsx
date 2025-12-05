import React, { useState, useRef } from 'react';
import {
  View,
  Modal,
  TouchableOpacity,
  FlatList,
  Text,
  Animated,
  Pressable,
} from 'react-native';
import FeatherIcon from 'react-native-vector-icons/Feather';

interface DropdownOption {
  label: string;
  value: string | number;
}

interface StyledDropdownPickerProps {
  selectedValue: string | number | undefined;
  onValueChange: (value: string | number) => void;
  items: DropdownOption[];
  placeholder?: string;
}

export default function StyledDropdownPicker({
  selectedValue,
  onValueChange,
  items,
  placeholder = 'Select an option',
}: StyledDropdownPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const selectedLabel =
    items.find((item) => item.value === selectedValue)?.label || placeholder;

  const openPicker = () => {
    setIsOpen(true);
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 200,
      useNativeDriver: true,
    }).start();
  };

  const closePicker = () => {
    Animated.timing(fadeAnim, {
      toValue: 0,
      duration: 200,
      useNativeDriver: true,
    }).start(() => setIsOpen(false));
  };

  const handleSelectItem = (value: string | number) => {
    onValueChange(value);
    closePicker();
  };

  const renderOption = ({ item }: { item: DropdownOption }) => {
    const isSelected = item.value === selectedValue;
    return (
      <TouchableOpacity
        onPress={() => handleSelectItem(item.value)}
        className={`px-4 py-3 border-b border-gray-200 flex-row items-center justify-between ${
          isSelected ? 'bg-teal-50' : 'bg-white'
        }`}
      >
        <Text
          className={`text-base ${
            isSelected
              ? 'text-teal-600 font-semibold'
              : 'text-gray-800 font-normal'
          }`}
        >
          {item.label}
        </Text>
        {isSelected && (
          <FeatherIcon name="check" size={20} color="#14b8a6" />
        )}
      </TouchableOpacity>
    );
  };

  return (
    <>
      {/* Trigger Button */}
      <TouchableOpacity
        onPress={openPicker}
        className="border border-gray-300 rounded-lg px-3 py-2 flex-row items-center justify-between bg-white"
      >
        <Text
          className={`text-base ${
            selectedValue ? 'text-gray-900' : 'text-gray-500'
          }`}
        >
          {selectedLabel}
        </Text>
        <FeatherIcon
          name="chevron-down"
          size={20}
          color={selectedValue ? '#374151' : '#9ca3af'}
        />
      </TouchableOpacity>

      {/* Centered Modal */}
      <Modal
        visible={isOpen}
        transparent
        animationType="none"
        onRequestClose={closePicker}
      >
        <Animated.View
          style={[
            {
              flex: 1,
              opacity: fadeAnim,
              backgroundColor: 'rgba(0, 0, 0, 0.5)',
            },
          ]}
          className="items-center justify-center"
        >
          <Pressable
            className="absolute inset-0"
            onPress={closePicker}
          />

          <View className="bg-white rounded-2xl mx-6 w-11/12 max-h-[60%] overflow-hidden z-10">
            {/* Header */}
            <View className="border-b border-gray-200 px-4 py-3 flex-row items-center justify-between">
              <Text className="text-lg font-semibold text-gray-900">
                Select Option
              </Text>
              <TouchableOpacity onPress={closePicker}>
                <FeatherIcon name="x" size={24} color="#6b7280" />
              </TouchableOpacity>
            </View>

            {/* Options List */}
            <FlatList
              data={items}
              keyExtractor={(item) => String(item.value)}
              renderItem={renderOption}
              scrollEnabled
              nestedScrollEnabled
              showsVerticalScrollIndicator
            />
          </View>
        </Animated.View>
      </Modal>
    </>
  );
}
