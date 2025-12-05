import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  ScrollView,
  Platform,
} from "react-native";
import { X, Calendar as CalendarIcon, Clock, ChevronDown, Plus, ChevronUp } from "lucide-react-native";
import { eventStorage, Event } from "@/utils/eventStorage";
import InlineTimePicker from "./InlineTimePicker";
import InlineDatePicker from "./InlineDatePicker";

interface AddEventModalProps {
  visible: boolean;
  onClose: () => void;
  selectedDate: string;
  onEventAdded: () => void;
}

const COLORS = [
  { name: "Green", value: "#10b981" },
  { name: "Yellow", value: "#fbbf24" },
  { name: "Purple", value: "#4f46e5" },
  { name: "Blue", value: "#3b82f6" },
  { name: "Red", value: "#ef4444" },
  { name: "Pink", value: "#ec4899" },
];

export default function AddEventModal({
  visible,
  onClose,
  selectedDate,
  onEventAdded,
}: AddEventModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedStudent, setSelectedStudent] = useState("");
  const [guestEmails, setGuestEmails] = useState<string[]>([]);
  const [newGuestEmail, setNewGuestEmail] = useState("");
  const [startDate, setStartDate] = useState(selectedDate);
  const [endDate, setEndDate] = useState(selectedDate);
  const [startHour, setStartHour] = useState("09");
  const [startMinute, setStartMinute] = useState("00");
  const [startPeriod, setStartPeriod] = useState("AM");
  const [endHour, setEndHour] = useState("10");
  const [endMinute, setEndMinute] = useState("00");
  const [endPeriod, setEndPeriod] = useState("AM");
  const [selectedColor, setSelectedColor] = useState(COLORS[0]);
  const [showStartTimePicker, setShowStartTimePicker] = useState(false);
  const [showEndTimePicker, setShowEndTimePicker] = useState(false);
  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);

  const addGuestEmail = () => {
    if (newGuestEmail.trim() && !guestEmails.includes(newGuestEmail.trim())) {
      setGuestEmails([...guestEmails, newGuestEmail.trim()]);
      setNewGuestEmail("");
    }
  };

  const removeGuestEmail = (email: string) => {
    setGuestEmails(guestEmails.filter(e => e !== email));
  };

  const handleStartTimeChange = (hour: string, minute: string, period: string) => {
    setStartHour(hour);
    setStartMinute(minute);
    setStartPeriod(period);
  };

  const handleEndTimeChange = (hour: string, minute: string, period: string) => {
    setEndHour(hour);
    setEndMinute(minute);
    setEndPeriod(period);
  };

  const handleSave = async () => {
    if (!title.trim()) {
      alert("Please enter an event title");
      return;
    }

    // Convert 12-hour time to 24-hour format
    const convertTo24Hour = (hour: string, minute: string, period: string) => {
      let hourNum = parseInt(hour);

      if (period === 'PM' && hourNum !== 12) {
        hourNum += 12;
      } else if (period === 'AM' && hourNum === 12) {
        hourNum = 0;
      }

      return `${hourNum.toString().padStart(2, '0')}:${minute}`;
    };

    await eventStorage.addEvent({
      title: title.trim(),
      date: startDate,
      startTime: convertTo24Hour(startHour, startMinute, startPeriod),
      endTime: convertTo24Hour(endHour, endMinute, endPeriod),
      color: selectedColor.value,
    });

    // Reset form
    setTitle("");
    setDescription("");
    setSelectedStudent("");
    setGuestEmails([]);
    setStartHour("09");
    setStartMinute("00");
    setStartPeriod("AM");
    setEndHour("10");
    setEndMinute("00");
    setEndPeriod("AM");
    setSelectedColor(COLORS[0]);

    onEventAdded();
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={false}
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-white">
        {/* Header */}
        <View className="flex-row items-center justify-between px-6 py-4 border-b border-slate-200">
          <View className="flex-row items-center">
            <CalendarIcon size={20} color="#64748b" />
            <Text className="text-lg font-semibold text-slate-900 ml-2">
              Add Event
            </Text>
          </View>
          <TouchableOpacity onPress={onClose}>
            <X size={24} color="#64748b" />
          </TouchableOpacity>
        </View>

        <ScrollView className="flex-1 px-6 py-4" showsVerticalScrollIndicator={false} nestedScrollEnabled={true}>
          {/* Event Title */}
          <View className="mb-4">
            <Text className="text-sm text-slate-700 mb-2">Event Title</Text>
            <TextInput
              className="border border-slate-300 rounded-lg px-4 py-3 text-slate-900"
              placeholder="Event Title"
              value={title}
              onChangeText={setTitle}
            />
          </View>

          {/* Description */}
          <View className="mb-4">
            <Text className="text-sm text-slate-700 mb-2">Description</Text>
            <TextInput
              className="border border-slate-300 rounded-lg px-4 py-3 text-slate-900"
              placeholder="Description"
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />
          </View>

          {/* Select Student */}
          <View className="mb-4">
            <Text className="text-sm text-slate-700 mb-2">
              Select Student <Text className="text-red-500">*</Text>
            </Text>
            <TouchableOpacity className="border border-slate-300 rounded-lg px-4 py-3 flex-row items-center justify-between">
              <Text className="text-slate-500">Select a student...</Text>
              <ChevronDown size={20} color="#64748b" />
            </TouchableOpacity>
            <Text className="text-xs text-slate-500 mt-1">10 student(s) assigned to you</Text>
          </View>

          {/* Guest Emails */}
          <View className="mb-4">
            <Text className="text-sm text-slate-700 mb-2">Guest Emails (Optional)</Text>
            <TouchableOpacity
              onPress={addGuestEmail}
              className="border border-dashed border-slate-300 rounded-lg px-4 py-3 flex-row items-center justify-center"
            >
              <Plus size={16} color="#64748b" />
              <Text className="text-slate-500 ml-2">Add Guest Email</Text>
            </TouchableOpacity>
            <Text className="text-xs text-slate-500 mt-1">
              Guests will be invited to Zoom meeting and Google Calendar event
            </Text>
            {guestEmails.map((email, index) => (
              <View key={index} className="flex-row items-center justify-between mt-2 bg-slate-50 px-3 py-2 rounded-lg">
                <Text className="text-slate-700">{email}</Text>
                <TouchableOpacity onPress={() => removeGuestEmail(email)}>
                  <X size={16} color="#64748b" />
                </TouchableOpacity>
              </View>
            ))}
          </View>

          {/* Date Row */}
          <View className="mb-4">
            <View className="flex-row gap-4">
              <View className="flex-1">
                <Text className="text-sm text-slate-700 mb-2">Date</Text>
                <TouchableOpacity
                  onPress={() => {
                    setShowStartDatePicker(!showStartDatePicker);
                    setShowEndDatePicker(false);
                    setShowStartTimePicker(false);
                    setShowEndTimePicker(false);
                  }}
                  className="border border-slate-300 rounded-lg px-4 py-3 flex-row items-center justify-between"
                >
                  <View className="flex-row items-center">
                    <CalendarIcon size={16} color="#64748b" />
                    <Text className="text-slate-900 ml-2">{startDate}</Text>
                  </View>
                  {showStartDatePicker ? (
                    <ChevronUp size={16} color="#64748b" />
                  ) : (
                    <ChevronDown size={16} color="#64748b" />
                  )}
                </TouchableOpacity>
              </View>
              <View className="flex-1">
                <Text className="text-sm text-slate-700 mb-2">End Date</Text>
                <TouchableOpacity
                  onPress={() => {
                    setShowEndDatePicker(!showEndDatePicker);
                    setShowStartDatePicker(false);
                    setShowStartTimePicker(false);
                    setShowEndTimePicker(false);
                  }}
                  className="border border-slate-300 rounded-lg px-4 py-3 flex-row items-center justify-between"
                >
                  <View className="flex-row items-center">
                    <CalendarIcon size={16} color="#64748b" />
                    <Text className="text-slate-900 ml-2">{endDate}</Text>
                  </View>
                  {showEndDatePicker ? (
                    <ChevronUp size={16} color="#64748b" />
                  ) : (
                    <ChevronDown size={16} color="#64748b" />
                  )}
                </TouchableOpacity>
              </View>
            </View>

            {/* Inline Date Pickers */}
            <InlineDatePicker
              visible={showStartDatePicker}
              selectedDate={startDate}
              onDateChange={setStartDate}
              onClose={() => setShowStartDatePicker(false)}
            />
            <InlineDatePicker
              visible={showEndDatePicker}
              selectedDate={endDate}
              onDateChange={setEndDate}
              onClose={() => setShowEndDatePicker(false)}
            />
          </View>

          {/* Time Row */}
          <View className="mb-4">
            <View className="flex-row gap-4">
              <View className="flex-1">
                <Text className="text-sm text-slate-700 mb-2">Start Time</Text>
                <TouchableOpacity
                  onPress={() => {
                    setShowStartTimePicker(!showStartTimePicker);
                    setShowEndTimePicker(false);
                    setShowStartDatePicker(false);
                    setShowEndDatePicker(false);
                  }}
                  className="border border-slate-300 rounded-lg px-4 py-3 flex-row items-center justify-between"
                >
                  <View className="flex-row items-center">
                    <Clock size={16} color="#64748b" />
                    <Text className="text-slate-900 ml-2">
                      {startHour}:{startMinute} {startPeriod}
                    </Text>
                  </View>
                  {showStartTimePicker ? (
                    <ChevronUp size={16} color="#64748b" />
                  ) : (
                    <ChevronDown size={16} color="#64748b" />
                  )}
                </TouchableOpacity>
              </View>
              <View className="flex-1">
                <Text className="text-sm text-slate-700 mb-2">End Time</Text>
                <TouchableOpacity
                  onPress={() => {
                    setShowEndTimePicker(!showEndTimePicker);
                    setShowStartTimePicker(false);
                    setShowStartDatePicker(false);
                    setShowEndDatePicker(false);
                  }}
                  className="border border-slate-300 rounded-lg px-4 py-3 flex-row items-center justify-between"
                >
                  <View className="flex-row items-center">
                    <Clock size={16} color="#64748b" />
                    <Text className="text-slate-900 ml-2">
                      {endHour}:{endMinute} {endPeriod}
                    </Text>
                  </View>
                  {showEndTimePicker ? (
                    <ChevronUp size={16} color="#64748b" />
                  ) : (
                    <ChevronDown size={16} color="#64748b" />
                  )}
                </TouchableOpacity>
              </View>
            </View>

            {/* Inline Time Pickers */}
            <InlineTimePicker
              visible={showStartTimePicker}
              hour={startHour}
              minute={startMinute}
              period={startPeriod}
              onTimeChange={handleStartTimeChange}
            />
            <InlineTimePicker
              visible={showEndTimePicker}
              hour={endHour}
              minute={endMinute}
              period={endPeriod}
              onTimeChange={handleEndTimeChange}
            />
          </View>

          {/* Generate Zoom Meeting */}
          <TouchableOpacity className="mb-4 flex-row items-center justify-between border border-slate-300 rounded-lg px-4 py-3">
            <View className="flex-row items-center">
              <View className="w-8 h-8 bg-blue-500 rounded items-center justify-center">
                <Text className="text-white text-xs font-bold">Z</Text>
              </View>
              <Text className="text-slate-700 ml-3">Generate Zoom Meeting Data</Text>
            </View>
            <Plus size={20} color="#64748b" />
          </TouchableOpacity>

          {/* Event Color */}
          <View className="mb-6">
            <Text className="text-sm text-slate-700 mb-2">Event Color</Text>
            <TouchableOpacity className="border border-slate-300 rounded-lg px-4 py-3 flex-row items-center justify-between">
              <View className="flex-row items-center">
                <View
                  style={{ backgroundColor: selectedColor.value }}
                  className="w-6 h-6 rounded-full mr-3"
                />
                <Text className="text-slate-900">{selectedColor.name}</Text>
              </View>
              <ChevronDown size={20} color="#64748b" />
            </TouchableOpacity>
          </View>
        </ScrollView>

        {/* Bottom Buttons */}
        <View className="flex-row px-6 py-4 border-t border-slate-200 gap-3">
          <TouchableOpacity
            onPress={onClose}
            className="flex-1 border border-slate-300 rounded-lg py-3 items-center"
          >
            <Text className="text-slate-700 font-semibold">Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleSave}
            className="flex-1 bg-orange-500 rounded-lg py-3 items-center"
          >
            <Text className="text-white font-semibold">Save</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}
