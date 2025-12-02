import { useState, useEffect } from "react";
import { View, Text, TextInput, TouchableOpacity, Modal, ScrollView, StyleSheet } from "react-native";
import { X, Calendar as CalendarIcon, Clock, ChevronDown, ChevronUp, User } from "lucide-react-native";
import { eventStorage, Event } from "@/utils/eventStorage";
import TimeRangePickerModal from "./TimeRangePickerModal";
import DatePickerModal from "./DatePickerModal";
import { formatYMDLocal } from "@/utils/date";

interface RescheduleEventModalProps {
  visible: boolean;
  onClose: () => void;
  event: Event | null;
  onEventRescheduled: () => void;
}

export default function RescheduleEventModal({
  visible,
  onClose,
  event,
  onEventRescheduled,
}: RescheduleEventModalProps) {
  const [startDate, setStartDate] = useState(event?.date || "");

  const [startHour, setStartHour] = useState("09");
  const [startMinute, setStartMinute] = useState("00");
  const [startPeriod, setStartPeriod] = useState<"AM" | "PM">("AM");

  const [endHour, setEndHour] = useState("10");
  const [endMinute, setEndMinute] = useState("00");
  const [endPeriod, setEndPeriod] = useState<"AM" | "PM">("AM");

  const [rescheduleReason, setRescheduleReason] = useState("");

  const [showTimeRangePicker, setShowTimeRangePicker] = useState(false);
  const [showStartDatePicker, setShowStartDatePicker] = useState(false);

  useEffect(() => {
    if (!event) return;

    setStartDate(event.date || "");

    if (event.startTime) {
      const [hour, minute] = event.startTime.split(":");
      const h = parseInt(hour, 10);
      const isPM = h >= 12;
      const display = h % 12 === 0 ? 12 : h % 12;
      setStartHour(String(display).padStart(2, "0"));
      setStartMinute(minute);
      setStartPeriod(isPM ? "PM" : "AM");
    }

    if (event.endTime) {
      const [hour, minute] = event.endTime.split(":");
      const h = parseInt(hour, 10);
      const isPM = h >= 12;
      const display = h % 12 === 0 ? 12 : h % 12;
      setEndHour(String(display).padStart(2, "0"));
      setEndMinute(minute);
      setEndPeriod(isPM ? "PM" : "AM");
    }
  }, [event]);

  const handleReschedule = async () => {
    if (!event) return;

    if (!rescheduleReason.trim()) {
      alert("Please provide a reason for rescheduling");
      return;
    }

    const updates: Partial<Event> = {
      requestedDate: startDate,
      requestedStartTime: `${String(startHour).padStart(2, "0")}:${startMinute}`,
      requestedEndTime: `${String(endHour).padStart(2, "0")}:${endMinute}`,
      rescheduleStatus: "pending",
      rescheduleReason: rescheduleReason.trim(),
      rescheduleRequestDate: new Date().toISOString(),
      originalDate: event.originalDate || event.date,
      originalStartTime: event.originalStartTime || event.startTime,
      originalEndTime: event.originalEndTime || event.endTime,
    };

    await eventStorage.updateEvent(event.id, updates);

    setRescheduleReason("");
    onEventRescheduled();
    onClose();
  };

  const isValid = rescheduleReason.trim().length > 0;
  if (!visible) return null;

  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          {/* Header */}
          <View className="px-6 py-4 flex-row items-center justify-between border-b border-slate-200">
            <View className="flex-row items-center">
              <CalendarIcon size={18} color="#64748b" />
              <Text className="text-lg font-semibold text-slate-900 ml-2">Request Reschedule</Text>
            </View>
            <TouchableOpacity onPress={onClose}>
              <X size={22} color="#64748b" />
            </TouchableOpacity>
          </View>

          {/* Content */}
          <ScrollView
            className="px-6 py-4"
            showsVerticalScrollIndicator={false}
            nestedScrollEnabled
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ paddingBottom: 8 }}
          >
            {event ? (
              <View className="bg-slate-50 rounded-xl p-3 mb-4">
                <Text className="text-base font-semibold text-slate-900">{event.title}</Text>
                {!!event.description && (
                  <Text className="text-sm text-slate-600 mt-0.5">{event.description}</Text>
                )}
                <View className="flex-row items-center mt-2">
                  <User size={16} color="#64748b" />
                  <Text className="text-sm text-slate-600 ml-2 capitalize">
                    With {event.createdBy || "counselor"}
                  </Text>
                </View>
                <View className="flex-row items-center mt-1">
                  <Clock size={16} color="#64748b" />
                  <Text className="text-sm text-slate-600 ml-2">
                    {event.date} • {event.startTime}
                    {event.endTime ? ` - ${event.endTime}` : ""}
                  </Text>
                </View>
              </View>
            ) : (
              <View className="bg-slate-50 rounded-xl p-3 mb-4">
                <Text className="text-base font-semibold text-slate-900">Loading...</Text>
              </View>
            )}

            {/* Reason */}
            <View className="mb-3">
              <Text className="text-xs font-semibold text-slate-500 mb-1">REASON</Text>
              <TextInput
                className="border border-slate-300 rounded-xl px-3 py-3 text-slate-900"
                placeholder="Briefly explain why you need a new time"
                value={rescheduleReason}
                onChangeText={setRescheduleReason}
                multiline
              />
            </View>

            {/* New date */}
            <View className="mb-3">
              <Text className="text-xs font-semibold text-slate-500 mb-1">NEW DATE</Text>
              <TouchableOpacity
                onPress={() => {
                  setShowStartDatePicker(true);
                  setShowTimeRangePicker(false);
                }}
                className="border border-slate-300 rounded-xl px-3 py-3 flex-row items-center justify-between"
              >
                <View className="flex-row items-center">
                  <CalendarIcon size={16} color="#64748b" />
                  <Text className="text-slate-900 ml-2">{startDate || "Select date"}</Text>
                </View>
                {showStartDatePicker ? (
                  <ChevronUp size={16} color="#64748b" />
                ) : (
                  <ChevronDown size={16} color="#64748b" />
                )}
              </TouchableOpacity>
            </View>

            {/* New time (single input opens time range modal) */}
            <View className="mb-3">
              <Text className="text-xs font-semibold text-slate-500 mb-1">NEW TIME</Text>
              <TouchableOpacity
                onPress={() => setShowTimeRangePicker(true)}
                className="border border-slate-300 rounded-xl px-3 py-3 flex-row items-center justify-between"
                activeOpacity={0.9}
              >
                <View className="flex-row items-center">
                  <Clock size={16} color="#64748b" />
                  <Text className="text-slate-900 ml-2">
                    {startHour}:{startMinute} {startPeriod} - {endHour}:{endMinute} {endPeriod}
                  </Text>
                </View>
                <ChevronDown size={16} color="#64748b" />
              </TouchableOpacity>
            </View>

            {/* Preview */}
            <View className="bg-indigo-50 rounded-xl p-3 mt-2">
              <Text className="text-xs font-semibold text-indigo-700 mb-1">REQUEST SUMMARY</Text>
              <Text className="text-sm text-indigo-800">
                {startDate || "Select date"} • {startHour}:{startMinute} {startPeriod} - {endHour}:{endMinute} {endPeriod}
              </Text>
            </View>

            <View className="h-4" />
          </ScrollView>

          {/* Footer */}
          <View className="px-6 py-4 border-t border-slate-200 flex-row gap-3">
            <TouchableOpacity onPress={onClose} className="flex-1 border border-slate-300 rounded-xl py-3 items-center">
              <Text className="text-slate-700 font-semibold">Close</Text>
            </TouchableOpacity>
            <TouchableOpacity
              disabled={!isValid || !event}
              onPress={handleReschedule}
              className={`flex-1 rounded-xl py-3 items-center ${isValid && event ? "bg-indigo-600" : "bg-slate-300"}`}
            >
              <Text className="text-white font-semibold">Send Request</Text>
            </TouchableOpacity>
          </View>

          {/* Day picker modal */}
          <DatePickerModal
            visible={showStartDatePicker}
            initialDate={startDate || formatYMDLocal(new Date())}
            onClose={() => setShowStartDatePicker(false)}
            onConfirm={(dateStr) => setStartDate(dateStr)}
            title="Pick a day"
            variant="day"
          />

          {/* Time range picker modal */}
          <TimeRangePickerModal
            visible={showTimeRangePicker}
            onClose={() => setShowTimeRangePicker(false)}
            title="Pick a time range"
            initialStart={{ hour: startHour, minute: startMinute, period: startPeriod }}
            initialEnd={{ hour: endHour, minute: endMinute, period: endPeriod }}
            onConfirm={({ startHour: sh, startMinute: sm, startPeriod: sp, endHour: eh, endMinute: em, endPeriod: ep }) => {
              setStartHour(sh); setStartMinute(sm); setStartPeriod(sp);
              setEndHour(eh); setEndMinute(em); setEndPeriod(ep);
              setShowTimeRangePicker(false);
            }}
          />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  modalContainer: {
    backgroundColor: "#fff",
    borderRadius: 20,
    width: "90%",
    maxWidth: 400,
    maxHeight: "90%",
    overflow: "hidden",
    // shadow / elevation
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
});