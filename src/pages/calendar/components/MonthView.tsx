import { View, Text } from "react-native";
import { Calendar } from "react-native-calendars";
import { Event } from "@/utils/eventStorage";
import EventCard from "./EventCard";
import { formatYMDLocal } from "@/utils/date";

interface MonthViewProps {
  selectedMonth: Date;                    // first day of the visible month
  events: Event[];
  onMonthChange: (monthStart: Date) => void;
  onEventPress: (event: Event) => void;
}

export default function MonthView({
  selectedMonth,
  events,
  onMonthChange,
  onEventPress,
}: MonthViewProps) {
  // YYYY-MM-DD
  const ymd = (d: Date) => formatYMDLocal(d);
  const monthStartStr = ymd(new Date(selectedMonth.getFullYear(), selectedMonth.getMonth(), 1));

  // Parse local YYYY-MM-DD + HH:mm
  const parseDateTime = (dateStr: string, timeStr?: string) => {
    const [y, m, d] = dateStr.split("-").map(Number);
    const [hh, mm] = (timeStr || "00:00").split(":").map(Number);
    return new Date(y, m - 1, d, hh, mm, 0, 0);
  };

  const isSameMonth = (dateStr: string, base: Date) => {
    const [y, m] = dateStr.split("-").map(Number);
    return y === base.getFullYear() && m - 1 === base.getMonth();
  };

  const humanDate = (dateStr: string) => {
    const [y, m, d] = dateStr.split("-").map(Number);
    const dt = new Date(y, m - 1, d);
    const month = dt.toLocaleString("en-US", { month: "short" });
    return `${month} ${dt.getDate()}`;
  };

  // Only show dots; do not highlight any selected day
  const getMarkedDates = () => {
    const marked: Record<string, any> = {};
    events.forEach((e) => {
      if (isSameMonth(e.date, selectedMonth)) {
        if (!marked[e.date]) marked[e.date] = { marked: true, dotColor: e.color };
      }
    });
    return marked;
  };

  // All events in this month (no day cut-off)
  const monthEvents = events
    .filter((e) => isSameMonth(e.date, selectedMonth))
    .sort(
      (a, b) =>
        parseDateTime(a.date, a.startTime).getTime() -
        parseDateTime(b.date, b.startTime).getTime()
    );

  const grouped: Record<string, Event[]> = monthEvents.reduce((acc, e) => {
    (acc[e.date] ||= []).push(e);
    return acc;
  }, {} as Record<string, Event[]>);

  const orderedDates = Object.keys(grouped).sort(
    (a, b) => parseDateTime(a).getTime() - parseDateTime(b).getTime()
  );

  const monthLabel = selectedMonth.toLocaleString("en-US", { month: "long", year: "numeric" });

  return (
    <View className="bg-white mt-3 relative">
      {/* Calendar — month-only interactions; ignore day presses */}
      <Calendar
        // Force a full rerender when month changes
        key={`${selectedMonth.getFullYear()}-${selectedMonth.getMonth()}`}
        current={monthStartStr}
        markedDates={getMarkedDates()}
        onDayPress={() => { /* no-op to prevent selecting a day */ }}
        // Keep for arrows; some builds fire this
        onMonthChange={(m) => onMonthChange(new Date(m.year, m.month - 1, 1))}
        // Always fires when visible month changes (swipe or arrows)
        onVisibleMonthsChange={(months) => {
          if (!months || months.length === 0) return;
          const { year, month } = months[0];
          const next = new Date(year, month - 1, 1);
          if (
            next.getFullYear() !== selectedMonth.getFullYear() ||
            next.getMonth() !== selectedMonth.getMonth()
          ) {
            onMonthChange(next);
          }
        }}
        enableSwipeMonths
        theme={{
          backgroundColor: "#ffffff",
          calendarBackground: "#ffffff",
          textSectionTitleColor: "#64748b",
          todayTextColor: "#4f46e5",
          dayTextColor: "#1e293b",
          textDisabledColor: "#cbd5e1",
          dotColor: "#4f46e5",
          selectedDotColor: "#ffffff",
          arrowColor: "#4f46e5",
          monthTextColor: "#1e293b",
          textDayFontWeight: "500",
          textMonthFontWeight: "bold",
          textDayHeaderFontWeight: "500",
          textDayFontSize: 14,
          textMonthFontSize: 18,
          textDayHeaderFontSize: 12,
        }}
      />

      {/* Full-month list */}
      <View className="px-6 py-4 border-t border-slate-200">
        <Text className="text-base font-semibold text-slate-900 mb-3">
          Events in {monthLabel}
        </Text>

        {orderedDates.length === 0 ? (
          <Text className="text-sm text-slate-500">No events this month</Text>
        ) : (
          orderedDates.map((dateKey) => (
            <View key={dateKey} className="mb-4">
              <Text className="text-sm font-semibold text-slate-700 mb-2">
                Events on {humanDate(dateKey)}
              </Text>
              {grouped[dateKey].map((e) => (
                <EventCard key={e.id} event={e} onPress={onEventPress} showTime />
              ))}
            </View>
          ))
        )}
      </View>
    </View>
  );
}
