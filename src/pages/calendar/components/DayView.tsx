import { View, Text, TouchableOpacity } from "react-native";
import { Event } from "@/utils/eventStorage";

interface DayViewProps {
  selectedDate: string;
  events: Event[];
  onEventPress: (event: Event) => void;
}

export default function DayView({ selectedDate, events, onEventPress }: DayViewProps) {
  // Generate time slots from 08:00 to 18:00
  const generateTimeSlots = () => {
    const slots = [];
    for (let hour = 8; hour <= 18; hour++) {
      slots.push(`${hour.toString().padStart(2, '0')}:00`);
    }
    return slots;
  };

  const timeSlots = generateTimeSlots();

  // Filter events for the selected date
  const dayEvents = events.filter(event => event.date === selectedDate);

  // Get events for a specific time slot
  const getEventsForTimeSlot = (time: string) => {
    return dayEvents.filter(event => {
      const eventHour = event.startTime.split(':')[0];
      const slotHour = time.split(':')[0];
      return eventHour === slotHour;
    });
  };

  return (
    <View className="px-6 py-4 bg-white mt-3 relative">
      {timeSlots.map((time, index) => {
        const slotEvents = getEventsForTimeSlot(time);

        return (
          <View key={index} className="flex-row items-start mb-4">
            {/* Time */}
            <Text className="text-sm text-slate-500 w-16">{time}</Text>

            {/* Event or Empty Slot */}
            <View className="flex-1 ml-4">
              {slotEvents.length > 0 ? (
                <View className="space-y-2">
                  {slotEvents.map((event) => (
                    <TouchableOpacity
                      key={event.id}
                      onPress={() => onEventPress(event)}
                      style={{
                        backgroundColor: event.rescheduleStatus === 'pending' ? '#fb923c' : event.color,
                        borderWidth: event.rescheduleStatus === 'pending' ? 2 : 0,
                        borderColor: '#ea580c'
                      }}
                      className="rounded-lg p-3 flex-row items-center justify-between"
                      activeOpacity={0.7}
                    >
                      <View className="flex-1">
                        {event.rescheduleStatus === 'pending' && (
                          <View className="flex-row items-center mb-1">
                            <View className="bg-white px-2 py-0.5 rounded">
                              <Text className="text-xs font-bold text-orange-600">
                                ⏱ AWAITING APPROVAL
                              </Text>
                            </View>
                          </View>
                        )}
                        <Text className="text-sm font-medium text-white mb-1">
                          {event.startTime} - {event.endTime}
                        </Text>
                        <Text className="text-sm font-semibold text-white">
                          {event.title}
                        </Text>
                        {event.rescheduleStatus === 'pending' && event.requestedDate && (
                          <Text className="text-xs text-white/90 mt-1">
                            Requested: {event.requestedDate} {event.requestedStartTime}
                            {event.requestedEndTime ? ` - ${event.requestedEndTime}` : ""}
                          </Text>
                        )}
                      </View>
                      {event.attendees && event.attendees > 0 && (
                        <View className="bg-white/20 rounded-full w-8 h-8 items-center justify-center">
                          <Text className="text-white text-xs">+{event.attendees}</Text>
                        </View>
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
              ) : (
                <View className="h-12" />
              )}
            </View>
          </View>
        );
      })}
    </View>
  );
}
