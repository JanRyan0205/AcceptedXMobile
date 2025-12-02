import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import { Calendar as CalendarIcon, Clock, User, Users } from "lucide-react-native";
import { Event } from "@/utils/eventStorage";

interface MeetingHistoryProps {
  events: Event[];
  onOpenDetails: (event: Event) => void; // renamed
}

const parseDateTime = (dateStr: string, timeStr?: string) => {
  const [y, m, d] = dateStr.split("-").map(Number);
  const [hh, mm] = (timeStr || "00:00").split(":").map(Number);
  return new Date(y, m - 1, d, hh, mm, 0, 0);
};

export default function MeetingHistory({ events, onOpenDetails }: MeetingHistoryProps) {
  const now = new Date();
  const past = events
    .filter(e => parseDateTime(e.date, e.endTime || e.startTime) < now)
    .sort((a, b) => parseDateTime(b.date, b.startTime).getTime() - parseDateTime(a.date, a.startTime).getTime());

  const grouped = past.reduce((acc: Record<string, Event[]>, e) => {
    acc[e.date] = acc[e.date] ? [...acc[e.date], e] : [e];
    return acc;
  }, {});
  const orderedDates = Object.keys(grouped).sort((a, b) => parseDateTime(b).getTime() - parseDateTime(a).getTime());

  const niceDate = (iso: string) => {
    const [y, m, d] = iso.split("-").map(Number);
    const dt = new Date(y, m - 1, d);
    const weekday = dt.toLocaleString("en-US", { weekday: "long" });
    const month = dt.toLocaleString("en-US", { month: "short" });
    return `${weekday}, ${month} ${dt.getDate()}, ${dt.getFullYear()}`;
  };

  if (orderedDates.length === 0) {
    return (
      <View className="flex-1 items-center justify-center px-6 py-12">
        <Text className="text-lg font-semibold text-slate-900 mb-2">No meeting history yet</Text>
        <Text className="text-sm text-slate-500 text-center">Finished meetings will appear here with details.</Text>
      </View>
    );
  }

  return (
    <ScrollView className="flex-1 bg-slate-50 px-6 py-4">
      <Text className="text-lg font-bold text-slate-900 mb-3">Meeting History</Text>

      {orderedDates.map(dateKey => (
        <View key={dateKey} className="mb-5">
          <Text className="text-sm font-semibold text-slate-700 mb-2">Events on {niceDate(dateKey)}</Text>

          {grouped[dateKey]
            .sort((a, b) => parseDateTime(a.date, a.startTime).getTime() - parseDateTime(b.date, b.startTime).getTime())
            .map(e => (
              <TouchableOpacity
                key={e.id}
                onPress={() => onOpenDetails(e)} // read-only
                className="bg-white rounded-lg p-4 mb-3 border-l-4"
                style={{ borderLeftColor: e.color }}
                activeOpacity={0.8}
              >
                <Text className="text-base font-semibold text-slate-900 mb-1">{e.title}</Text>
                {e.description && <Text className="text-sm text-slate-600 mb-2">{e.description}</Text>}

                <View className="flex-row items-center mb-1">
                  <CalendarIcon size={14} color="#64748b" />
                  <Text className="text-sm text-slate-700 ml-2">{e.date}</Text>
                  <Clock size={14} color="#64748b" style={{ marginLeft: 12 }} />
                  <Text className="text-sm text-slate-700 ml-2">
                    {e.startTime}{e.endTime ? ` - ${e.endTime}` : ""}
                  </Text>
                </View>

                <View className="flex-row items-center">
                  <User size={14} color="#64748b" />
                  <Text className="text-sm text-slate-700 ml-2 capitalize">{e.createdBy ? `With ${e.createdBy}` : "Session"}</Text>
                  {typeof e.attendees === "number" && e.attendees > 0 && (
                    <>
                      <Users size={14} color="#64748b" style={{ marginLeft: 12 }} />
                      <Text className="text-sm text-slate-700 ml-2">{e.attendees} attendee(s)</Text>
                    </>
                  )}
                </View>
              </TouchableOpacity>
            ))}
        </View>
      ))}
      <View className="h-8" />
    </ScrollView>
  );
}