import { View, Text } from "react-native";
import { Event } from "@/utils/eventStorage";
import EventCard from "./EventCard";
import { formatYMDLocal } from "@/utils/date";

interface WeeklyAgendaProps {
  weekOf: Date;              // any date within the target week
  events: Event[];
  onEventPress: (event: Event) => void;
}

const startOfWeekFor = (date: Date) => {
  const base = new Date(date);
  base.setHours(0, 0, 0, 0);
  const start = new Date(base);
  start.setDate(base.getDate() - base.getDay()); // Sunday as start
  return start;
};
const addDays = (date: Date, days: number) => {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
};
const parseDateTime = (dateStr: string, timeStr?: string) => {
  const [y, m, d] = dateStr.split("-").map(Number);
  const [hh, mm] = (timeStr || "00:00").split(":").map(Number);
  return new Date(y, m - 1, d, hh, mm, 0, 0);
};
const fmtDayLabel = (d: Date) =>
  d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });

export default function WeeklyAgenda({ weekOf, events, onEventPress }: WeeklyAgendaProps) {
  const weekStart = startOfWeekFor(weekOf);
  const weekEnd = addDays(weekStart, 7); // exclusive upper bound

  // Filter to week, group by date, sort by time
  const inWeek = events
    .filter(e => {
      const dt = parseDateTime(e.date, e.startTime);
      return dt >= weekStart && dt < weekEnd;
    })
    .sort((a, b) => parseDateTime(a.date, a.startTime).getTime() - parseDateTime(b.date, b.startTime).getTime());

  const days: Date[] = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const byDate = inWeek.reduce<Record<string, Event[]>>((acc, e) => {
    (acc[e.date] ||= []).push(e);
    return acc;
  }, {});

  return (
    <View className="px-6 py-4 bg-white mt-3">
      {days.map((d) => {
        const key = formatYMDLocal(d);
        const items = byDate[key] || [];
        return (
          <View key={key} className="mb-4">
            <Text className="text-sm font-semibold text-slate-700 mb-2">{fmtDayLabel(d)}</Text>
            {items.length === 0 ? (
              <Text className="text-xs text-slate-400">No meetings</Text>
            ) : (
              items.map(e => (
                <EventCard key={e.id} event={e} onPress={onEventPress} showTime />
              ))
            )}
          </View>
        );
      })}
    </View>
  );
}