import { View, Text, ScrollView, TouchableOpacity, Alert } from "react-native";
import { Clock, Calendar as CalendarIcon, User, AlertCircle } from "lucide-react-native";
import { Event } from "@/utils/eventStorage";
import { eventStorage } from "@/utils/eventStorage";

interface PendingRequestsProps {
  events: Event[];
  onEventPress: (event: Event) => void;
  onCancelled: () => void; // <—
}

export default function PendingRequests({ events, onEventPress, onCancelled }: PendingRequestsProps) {
  // Filter events with pending reschedule status
  const pendingEvents = events.filter(event => event.rescheduleStatus === 'pending');

  if (pendingEvents.length === 0) {
    return (
      <View className="flex-1 items-center justify-center px-6 py-12">
        <View className="w-20 h-20 rounded-full bg-slate-100 items-center justify-center mb-4">
          <AlertCircle size={40} color="#94a3b8" />
        </View>
        <Text className="text-lg font-semibold text-slate-900 mb-2">
          No Pending Requests
        </Text>
        <Text className="text-sm text-slate-500 text-center">
          You don't have any pending reschedule requests at the moment
        </Text>
      </View>
    );
  }

  return (
    <ScrollView className="flex-1 bg-slate-50 px-6 py-4">
      <View className="mb-4">
        <Text className="text-lg font-bold text-slate-900 mb-1">
          Pending Reschedule Requests
        </Text>
        <Text className="text-sm text-slate-500">
          {pendingEvents.length} request{pendingEvents.length !== 1 ? 's' : ''} awaiting approval
        </Text>
      </View>

      {pendingEvents.map((event) => (
        <TouchableOpacity
          key={event.id}
          onPress={() => onEventPress(event)}
          className="bg-white rounded-lg p-4 mb-3 border-l-4"
          style={{ borderLeftColor: event.color }}
          activeOpacity={0.7}
        >
          {/* Event Title */}
          <View className="flex-row items-start justify-between mb-3">
            <View className="flex-1">
              <Text className="text-lg font-bold text-slate-900 mb-1">
                {event.title}
              </Text>
              {event.description && (
                <Text className="text-sm text-slate-600 mb-2">
                  {event.description}
                </Text>
              )}
            </View>
            <View className="bg-orange-100 px-3 py-1 rounded-full ml-2">
              <Text className="text-xs font-semibold text-orange-600">
                PENDING
              </Text>
            </View>
          </View>

          {/* Created By */}
          {event.createdBy && (
            <View className="flex-row items-center mb-3">
              <User size={16} color="#64748b" />
              <Text className="text-sm text-slate-600 ml-2 capitalize">
                Created by: {event.createdBy}
              </Text>
            </View>
          )}

          {/* Original Time */}
          <View className="bg-slate-50 rounded-lg p-3 mb-3">
            <Text className="text-xs font-semibold text-slate-500 mb-2">
              ORIGINAL TIME
            </Text>
            <View className="flex-row items-center">
              <CalendarIcon size={14} color="#94a3b8" />
              <Text className="text-sm text-slate-700 ml-2">
                {event.date}
              </Text>
              <Clock size={14} color="#94a3b8" className="ml-3" />
              <Text className="text-sm text-slate-700 ml-2">
                {event.startTime} - {event.endTime}
              </Text>
            </View>
          </View>

          {/* Requested Time */}
          <View className="bg-orange-50 rounded-lg p-3 mb-3">
            <Text className="text-xs font-semibold text-orange-600 mb-2">
              REQUESTED NEW TIME
            </Text>
            <View className="flex-row items-center">
              <CalendarIcon size={14} color="#f97316" />
              <Text className="text-sm text-orange-700 ml-2 font-medium">
                {event.requestedDate}
              </Text>
              <Clock size={14} color="#f97316" className="ml-3" />
              <Text className="text-sm text-orange-700 ml-2 font-medium">
                {event.requestedStartTime} - {event.requestedEndTime}
              </Text>
            </View>
          </View>

          {/* Reschedule Reason */}
          {event.rescheduleReason && (
            <View className="border-t border-slate-200 pt-3">
              <Text className="text-xs font-semibold text-slate-500 mb-1">
                REASON
              </Text>
              <Text className="text-sm text-slate-700">
                {event.rescheduleReason}
              </Text>
            </View>
          )}

          {/* Request Date */}
          {event.rescheduleRequestDate && (
            <View className="mt-2">
              <Text className="text-xs text-slate-400">
                Requested on {new Date(event.rescheduleRequestDate).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </Text>
            </View>
          )}

          {/* Actions */}
          <View className="flex-row gap-3 mt-3">
            <TouchableOpacity
              onPress={() => onEventPress(event)}
              className="flex-1 border border-slate-300 rounded-lg py-2 items-center"
              activeOpacity={0.8}
            >
              <Text className="text-slate-700 font-semibold">View</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                Alert.alert(
                  "Cancel request",
                  "This will remove the reschedule request and keep the original time.",
                  [
                    { text: "No" },
                    {
                      text: "Yes, cancel",
                      style: "destructive",
                      onPress: async () => {
                        await eventStorage.cancelReschedule(event.id);
                        onCancelled();
                      },
                    },
                  ]
                );
              }}
              className="flex-1 border border-red-500 rounded-lg py-2 items-center"
              activeOpacity={0.8}
            >
              <Text className="text-red-600 font-semibold">Cancel Request</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}
