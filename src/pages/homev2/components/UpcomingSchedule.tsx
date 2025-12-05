import { View, Text, TouchableOpacity, Linking } from "react-native";
import { MoreHorizontal, Video } from "lucide-react-native";

type ScheduleItem = {
  id: string;
  student: string;
  topic: string;
  time: string;
  color: string;
  zoomUrl: string;
};

const scheduleData: { date: string; items: ScheduleItem[] }[] = [
  {
    date: "13 January",
    items: [
      {
        id: "1",
        student: "Alice Johnson",
        topic: "Weekly Check‑in",
        time: "09:00",
        color: "bg-indigo-500",
        zoomUrl: "https://zoom.us/j/123456789?pwd=dummy",
      },
      {
        id: "2",
        student: "Brian Lee",
        topic: "Career Counseling",
        time: "15:00",
        color: "bg-teal-500",
        zoomUrl: "https://zoom.us/j/987654321?pwd=dummy",
      },
    ],
  },
  {
    date: "14 January",
    items: [
      {
        id: "3",
        student: "Carla Mendes",
        topic: "Study Plan Review",
        time: "11:10",
        color: "bg-amber-400",
        zoomUrl: "https://zoom.us/j/24682468?pwd=dummy",
      },
      {
        id: "4",
        student: "David Park",
        topic: "Parent Conference",
        time: "16:00",
        color: "bg-indigo-600",
        zoomUrl: "https://zoom.us/j/13571357?pwd=dummy",
      },
    ],
  },
];

export default function UpcomingSchedule() {
  return (
    <View className="px-6 py-4 bg-white mt-3">
      <View className="flex-row items-center justify-between mb-4">
        <Text className="text-lg font-semibold text-slate-900">
          Counselor Schedule
        </Text>
        <TouchableOpacity>
          <MoreHorizontal size={20} color="#64748b" />
        </TouchableOpacity>
      </View>

      {scheduleData.map((schedule, idx) => (
        <View key={idx} className="mb-4">
          <Text className="text-sm text-slate-500 mb-3">{schedule.date}</Text>

          {schedule.items.map((item) => (
            <View key={item.id} className="flex-row items-start mb-3">
              {/* Color Bar */}
              <View className={`w-1 h-full ${item.color} rounded-full mr-3`} />

              {/* Content */}
              <View className="flex-1">
                <Text className="text-base font-medium text-slate-900">
                  {item.student} — {item.topic}
                </Text>
                <View className="flex-row items-center justify-between mt-1">
                  <Text className="text-sm text-slate-500">{item.time}</Text>
                  <TouchableOpacity
                    onPress={() => Linking.openURL(item.zoomUrl)}
                    className="flex-row items-center bg-indigo-50 px-2 py-1 rounded-md"
                  >
                    <Video size={14} color="#4f46e5" />
                    <Text className="text-xs text-indigo-600 ml-1 font-medium">
                      Join Zoom
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}
