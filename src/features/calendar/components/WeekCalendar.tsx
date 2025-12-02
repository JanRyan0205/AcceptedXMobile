import { View, Text, Pressable } from "react-native";
import { useMemo } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react-native";

interface WeekCalendarProps {
  selectedDate: Date;
  onDateSelect: (date: Date) => void;
  showSelection?: boolean; // when false, don't visually highlight a day
  showArrows?: boolean;    // new: allow hiding arrows (use Calendar icon in header instead)
}

export default function WeekCalendar({ selectedDate, onDateSelect, showSelection = false, showArrows = false }: WeekCalendarProps) {
  const dayAbbreviations = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const DAY_WIDTH = "14.2857%"; // 7 equal columns
  const HIGHLIGHT_COLOR = "rgba(93,95,239,0.15)";

  const startOfWeekFor = (date: Date) => {
    const base = new Date(date);
    base.setHours(0, 0, 0, 0);
    const start = new Date(base);
    start.setDate(base.getDate() - base.getDay());
    return start;
  };
  const addDays = (date: Date, days: number) => {
    const d = new Date(date);
    d.setDate(d.getDate() + days);
    d.setHours(0, 0, 0, 0);
    return d;
  };
  const getWeekDays = (date: Date) => {
    const start = startOfWeekFor(date);
    return Array.from({ length: 7 }, (_, i) => addDays(start, i));
  };

  const weekDays = useMemo(() => getWeekDays(selectedDate), [selectedDate]);

  return (
    <View className="bg-white py-3">
      <View className="relative h-16">
        {/* Continuous highlight bar behind the week numbers (now optional) */}
        {showSelection && (
          <View
            pointerEvents="none"
            style={{
              position: "absolute",
              left: showArrows ? 40 : 0, // leave room for 40px arrows
              right: showArrows ? 40 : 0,
              top: 6,
              bottom: 6,
              backgroundColor: HIGHLIGHT_COLOR,
              borderRadius: 10,
            }}
          />
        )}

        {/* Evenly distributed days, minimal style */}
        <View
          className="flex-row items-center h-16"
          style={{ paddingLeft: showArrows ? 40 : 0, paddingRight: showArrows ? 40 : 0 }}
        >
          {weekDays.map((day, index) => (
            <Pressable
              key={index}
              onPress={() => onDateSelect(day)}
              android_ripple={{ color: "#e2e8f0", borderless: false }}
              style={{ width: "14.2857%", alignItems: "center", paddingVertical: 4 }}
            >
              <Text className="text-[11px] mb-1 text-slate-500" style={{ letterSpacing: 0.2 }}>
                {dayAbbreviations[day.getDay()]}
              </Text>
              <Text className="text-slate-900 font-semibold">{day.getDate()}</Text>
            </Pressable>
          ))}
        </View>

        {showArrows && (
          <>
            {/* Prev week chevron — aligned with numbers; 40x40 target */}
            <Pressable
              onPress={() => onDateSelect(addDays(selectedDate, -7))}
              accessibilityRole="button"
              hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
              className="absolute"
              style={{
                left: 0,
                top: "50%",
                marginTop: -20,
                width: 40,
                height: 40,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <ChevronLeft size={16} color="#475569" />
            </Pressable>

            {/* Next week chevron — aligned with numbers; 40x40 target */}
            <Pressable
              onPress={() => onDateSelect(addDays(selectedDate, 7))}
              accessibilityRole="button"
              hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
              className="absolute"
              style={{
                right: 0,
                top: "50%",
                marginTop: -20,
                width: 40,
                height: 40,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <ChevronRight size={16} color="#475569" />
            </Pressable>
          </>
        )}
      </View>
    </View>
  );
}
