import { View, Text, TouchableOpacity, Modal, ScrollView, Linking, Pressable, StyleSheet } from "react-native";
import { X, Calendar as CalendarIcon, Clock, User, Users, Link as LinkIcon } from "lucide-react-native";
import { Event } from "@/utils/eventStorage";

interface Props {
  visible: boolean;
  event: Event | null;
  onClose: () => void;
  onRequestReschedule?: (event: Event) => void;
}

export default function MeetingDetailsModal({ visible, event, onClose, onRequestReschedule }: Props) {
  if (!visible || !event) return null;

  const pending = event.rescheduleStatus === "pending";
  const joinUrl = event.meetingUrl || `https://zoom.us/j/${String(event.id).padStart(9, "0")}`;

  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={styles.card}>
          {/* Header */}
          <View className="flex-row items-center justify-between px-6 py-4 border-b border-slate-200">
            <Text className="text-lg font-semibold text-slate-900">Meeting Details</Text>
            <TouchableOpacity onPress={onClose}>
              <X size={22} color="#64748b" />
            </TouchableOpacity>
          </View>

          <ScrollView className="px-6 py-4" showsVerticalScrollIndicator={false} nestedScrollEnabled>
            {/* Title */}
            <Text className="text-xl font-bold text-slate-900">{event.title}</Text>
            {event.description && <Text className="text-sm text-slate-600 mt-1">{event.description}</Text>}

            {/* Meta */}
            <View className="flex-row items-center mt-3">
              <CalendarIcon size={16} color="#64748b" />
              <Text className="text-sm text-slate-700 ml-2">{event.date}</Text>
              <Clock size={16} color="#64748b" style={{ marginLeft: 12 }} />
              <Text className="text-sm text-slate-700 ml-2">
                {event.startTime}{event.endTime ? ` - ${event.endTime}` : ""}
              </Text>
            </View>

            <View className="flex-row items-center mt-2 mb-2">
              <User size={16} color="#64748b" />
              <Text className="text-sm text-slate-700 ml-2 capitalize">
                {event.createdBy ? `With ${event.createdBy}` : "Session"}
              </Text>
              {typeof event.attendees === "number" && event.attendees > 0 && (
                <>
                  <Users size={16} color="#64748b" style={{ marginLeft: 12 }} />
                  <Text className="text-sm text-slate-700 ml-2">{event.attendees} attendee(s)</Text>
                </>
              )}
            </View>

            {/* Zoom link */}
            <TouchableOpacity
              activeOpacity={0.9}
              onPress={() => Linking.openURL(joinUrl).catch(() => {})}
              className="bg-indigo-50 rounded-xl p-3 flex-row items-center justify-between"
            >
              <View className="flex-row items-center">
                <LinkIcon size={16} color="#4f46e5" />
                <Text numberOfLines={1} className="text-sm text-indigo-800 ml-2 max-w-[240px]">
                  {joinUrl}
                </Text>
              </View>
              <Text className="text-sm font-semibold text-indigo-700">Open</Text>
            </TouchableOpacity>

            <View className="h-6" />
          </ScrollView>

          {/* Footer actions */}
          <View className="px-6 py-4 border-t border-slate-200 flex-row gap-3">
            <TouchableOpacity onPress={onClose} className="flex-1 border border-slate-300 rounded-lg py-3 items-center">
              <Text className="text-slate-700 font-semibold">Close</Text>
            </TouchableOpacity>
            <TouchableOpacity
              disabled={!onRequestReschedule || pending}
              onPress={() => onRequestReschedule?.(event)}
              className={`flex-1 rounded-lg py-3 items-center ${!onRequestReschedule || pending ? "bg-slate-300" : "bg-indigo-600"}`}
            >
              <Text className="text-white font-semibold">
                {pending ? "Requested" : "Request Reschedule"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    alignItems: "center",
    justifyContent: "center",
  },
  card: {
    width: "92%",
    maxWidth: 420,
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
    maxHeight: "90%",
  },
});