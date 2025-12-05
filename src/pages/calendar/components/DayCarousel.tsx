import { View, Text, TouchableOpacity, Pressable, Animated } from "react-native";
import { useMemo, useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react-native";

interface DayCarouselProps {
  selectedDate: Date;
  onDateSelect: (date: Date) => void;
  onOpenDayPicker?: () => void; // open modal when tapping the selected day
}

export default function DayCarousel({ selectedDate, onDateSelect, onOpenDayPicker }: DayCarouselProps) {
  const addDays = (date: Date, days: number) => {
    const d = new Date(date);
    d.setDate(d.getDate() + days);
    d.setHours(0, 0, 0, 0);
    return d;
  };

  const isSameDay = (a: Date, b: Date) =>
    a.getDate() === b.getDate() && a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear();

  const buildStrip = (base: Date) => Array.from({ length: 5 }, (_, i) => addDays(base, i - 2));
  const strip = useMemo(() => buildStrip(selectedDate), [selectedDate]);

  // fade between day changes
  const fade = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    fade.setValue(0);
    Animated.timing(fade, { toValue: 1, duration: 160, useNativeDriver: true }).start();
  }, [selectedDate]);

  const HIGHLIGHT = "#E8E9FF";

  return (
    <View className="bg-white py-3">
      <View className="relative h-20">
        <Animated.View className="flex-row items-center justify-center h-20" style={{ opacity: fade, paddingLeft: 40, paddingRight: 40 }}>
          {strip.map((day, idx) => {
            const selected = isSameDay(day, selectedDate);
            return (
              <TouchableOpacity
                key={idx}
                className="items-center py-2"
                style={{ width: "20%" }}
                activeOpacity={0.9}
                onPress={() => (selected ? onOpenDayPicker?.() : onDateSelect(day))}
              >
                <Text className={`text-xs mb-1 ${selected ? "text-slate-800" : "text-slate-500"}`}>
                  {day.toLocaleDateString("en-US", { weekday: "short" })}
                </Text>
                <View
                  style={{
                    minWidth: 48,
                    height: 32,
                    paddingHorizontal: 8,
                    borderRadius: 12,
                    backgroundColor: selected ? HIGHLIGHT : "transparent",
                    alignItems: "center",
                    justifyContent: "center",
                    shadowColor: selected ? "#000" : "transparent",
                    shadowOpacity: selected ? 0.06 : 0,
                    shadowRadius: selected ? 4 : 0,
                    shadowOffset: { width: 0, height: 2 },
                    elevation: selected ? 1 : 0,
                  }}
                >
                  <Text className="font-semibold text-slate-900">{day.getDate()}</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </Animated.View>

        {/* 40x40 arrows aligned with numbers */}
        <Pressable
          onPress={() => onDateSelect(addDays(selectedDate, -1))}
          accessibilityRole="button"
          hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
          className="absolute"
          style={{ left: 0, top: "50%", marginTop: -20, width: 40, height: 40, alignItems: "center", justifyContent: "center" }}
        >
          <ChevronLeft size={16} color="#475569" />
        </Pressable>
        <Pressable
          onPress={() => onDateSelect(addDays(selectedDate, 1))}
          accessibilityRole="button"
          hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
          className="absolute"
          style={{ right: 0, top: "50%", marginTop: -20, width: 40, height: 40, alignItems: "center", justifyContent: "center" }}
        >
          <ChevronRight size={16} color="#475569" />
        </Pressable>
      </View>
    </View>
  );
}