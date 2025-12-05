import { View, Text, TouchableOpacity, Animated } from "react-native";
import { useState, useEffect, useRef } from "react";
import { Calendar, DateData } from "react-native-calendars";
import { ChevronLeft, ChevronRight } from "lucide-react-native";

interface InlineDatePickerProps {
  visible: boolean;
  selectedDate: string;
  onDateChange: (date: string) => void;
  onClose: () => void;
}

export default function InlineDatePicker({
  visible,
  selectedDate,
  onDateChange,
  onClose,
}: InlineDatePickerProps) {
  const [height] = useState(new Animated.Value(0));

  useEffect(() => {
    Animated.timing(height, {
      toValue: visible ? 380 : 0,
      duration: 300,
      useNativeDriver: false,
    }).start();
  }, [visible]);

  const handleDayPress = (day: DateData) => {
    onDateChange(day.dateString);
    // Auto-close after selection
    setTimeout(() => {
      onClose();
    }, 200);
  };

  if (!visible) return null;

  return (
    <Animated.View style={{ height, overflow: 'hidden' }}>
      <View style={{ backgroundColor: '#ffffff', paddingVertical: 16, paddingHorizontal: 12, borderTopWidth: 1, borderTopColor: '#e5e7eb' }}>
        <Calendar
          current={selectedDate}
          onDayPress={handleDayPress}
          markedDates={{
            [selectedDate]: {
              selected: true,
              selectedColor: '#f97316',
            },
          }}
          theme={{
            calendarBackground: '#ffffff',
            textSectionTitleColor: '#6b7280',
            selectedDayBackgroundColor: '#f97316',
            selectedDayTextColor: '#ffffff',
            todayTextColor: '#f97316',
            dayTextColor: '#1f2937',
            textDisabledColor: '#d1d5db',
            monthTextColor: '#1f2937',
            textDayFontWeight: '400',
            textMonthFontWeight: '600',
            textDayHeaderFontWeight: '600',
            textDayFontSize: 16,
            textMonthFontSize: 17,
            textDayHeaderFontSize: 13,
          }}
          renderArrow={(direction) =>
            direction === 'left' ? (
              <ChevronLeft size={20} color="#f97316" />
            ) : (
              <ChevronRight size={20} color="#f97316" />
            )
          }
        />
      </View>
    </Animated.View>
  );
}
