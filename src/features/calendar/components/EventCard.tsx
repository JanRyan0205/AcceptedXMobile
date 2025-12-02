import { View, Text, TouchableOpacity } from "react-native";
import { Event } from "@/utils/eventStorage";

interface EventCardProps {
  event: Event;
  onPress: (event: Event) => void;
  showTime?: boolean;
  compact?: boolean;
}

export default function EventCard({ event, onPress, showTime = true, compact = false }: EventCardProps) {
  return (
    <TouchableOpacity
      onPress={() => onPress(event)}
      style={{ backgroundColor: event.color }}
      className={`rounded-lg p-3 flex-row items-center justify-between ${compact ? '' : 'mb-2'}`}
      activeOpacity={0.7}
    >
      <View className="flex-1">
        {showTime && (
          <Text className="text-sm font-medium text-white mb-1">
            {event.startTime} {event.endTime && `- ${event.endTime}`}
          </Text>
        )}
        <Text className="text-sm font-semibold text-white">
          {event.title}
        </Text>
        {event.rescheduleStatus === 'pending' && (
          <View className="flex-row items-center mt-2">
            <View className="bg-white/90 px-2 py-1 rounded">
              <Text className="text-xs font-bold text-orange-600">
                RESCHEDULE PENDING
              </Text>
            </View>
          </View>
        )}
      </View>
      {event.attendees && event.attendees > 0 && (
        <View className="bg-white/20 rounded-full w-8 h-8 items-center justify-center">
          <Text className="text-white text-xs">+{event.attendees}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}
