import { View, Text, TouchableOpacity } from "react-native";
import { Calendar as CalendarIcon } from "lucide-react-native";

interface DateHeaderProps {
  selectedDate: Date;
  // week picker icon
  showWeekPickerIcon?: boolean;
  onPressWeekPicker?: () => void;
  showWeekHint?: boolean;
  // day picker icon
  showDayPickerIcon?: boolean;
  onPressDayPicker?: () => void;
  showDayHint?: boolean;
}

export default function DateHeader({
  selectedDate,
  showWeekPickerIcon,
  onPressWeekPicker,
  showWeekHint,
  showDayPickerIcon,
  onPressDayPicker,
  showDayHint,
}: DateHeaderProps) {
  const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  const dayName = dayNames[selectedDate.getDay()];
  const monthYear = `${monthNames[selectedDate.getMonth()]} ${selectedDate.getFullYear()}`;
  const showAnyPickerIcon = !!(showWeekPickerIcon || showDayPickerIcon);
  const tooltipText = showDayPickerIcon ? "Pick a day" : "Pick a week";
  const onPressIcon = showDayPickerIcon ? onPressDayPicker : onPressWeekPicker;
  const showHint = showDayPickerIcon ? showDayHint : showWeekHint;

  return (
    <View className="px-6 py-3 bg-white">
      <Text className="text-sm text-slate-600">{dayName}</Text>

      <View className="flex-row items-center justify-between">
        <Text className="text-2xl font-semibold text-slate-900">{monthYear}</Text>

        {showAnyPickerIcon && (
          <View style={{ position: "relative" }}>
            <TouchableOpacity
              onPress={onPressIcon}
              accessibilityRole="button"
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <CalendarIcon size={20} color="#64748b" />
            </TouchableOpacity>

            {showHint && (
              <View
                style={{
                  position: "absolute",
                  top: 24,
                  right: 0,
                  backgroundColor: "#0f172a",
                  paddingVertical: 4,
                  paddingHorizontal: 8,
                  borderRadius: 8,
                }}
              >
                <Text style={{ color: "#fff", fontSize: 12 }}>{tooltipText}</Text>
              </View>
            )}
          </View>
        )}
      </View>
    </View>
  );
}
