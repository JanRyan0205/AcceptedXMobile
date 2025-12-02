import { View, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useState, useEffect } from "react";

// Components
import DateHeader from "./components/DateHeader";
import ViewSelector from "./components/ViewSelector";
import WeekCalendar from "./components/WeekCalendar";
import DayView from "./components/DayView";
import MonthView from "./components/MonthView";
import PendingRequests from "./components/PendingRequests";
import RescheduleEventModal from "./components/RescheduleEventModal";
import MeetingHistory from "./components/MeetingHistory";
import WeeklyAgenda from "./components/WeeklyAgenda";
import DayCarousel from "./components/DayCarousel";
import DatePickerModal from "./components/DatePickerModal";
import MeetingDetailsModal from "./components/MeetingDetailsModal";

import { Event, eventStorage } from "@/utils/eventStorage";
import { formatYMDLocal } from "@/utils/date";

export default function CalendarScreen() {
  const [selectedView, setSelectedView] = useState<"Day" | "Week" | "Month" | "Requests" | "History">("Day");
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedMonth, setSelectedMonth] = useState(
    () => new Date(new Date().getFullYear(), new Date().getMonth(), 1)
  );

  const [events, setEvents] = useState<Event[]>([]);
  const [showRescheduleModal, setShowRescheduleModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [showDayPicker, setShowDayPicker] = useState(false);
  const [showWeekPicker, setShowWeekPicker] = useState(false);
  const [showMonthPicker, setShowMonthPicker] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  const formatDate = (date: Date) => formatYMDLocal(date);

  // Load events
  const loadEvents = async () => {
    try {
      const allEvents = await eventStorage.getEvents();
      setEvents(allEvents);
    } catch {
      setEvents([]);
    }
  };

  useEffect(() => {
    loadEvents();
  }, [refreshKey]);

  // Sync month when switching to Month view
  useEffect(() => {
    if (selectedView === "Month") {
      setSelectedMonth(new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1));
    }
  }, [selectedView, selectedDate]);

  const handleEventPress = (event: Event) => {
    setSelectedEvent(event);
    setShowDetailsModal(true);
  };

  const handleRequestReschedule = (event: Event) => {
    setSelectedEvent(event);
    setShowDetailsModal(false);
    setShowRescheduleModal(true);
  };

  const handleEventRescheduled = () => {
    setRefreshKey((k) => k + 1);
  };

  const handlePickDay = (dateStr: string) => {
    const [y, m, d] = dateStr.split("-").map(Number);
    setSelectedDate(new Date(y, m - 1, d));
  };
  const handlePickMonth = (dateStr: string) => {
    const [y, m] = dateStr.split("-").map(Number);
    setSelectedMonth(new Date(y, (m ?? 1) - 1, 1));
  };

  return (
    <SafeAreaView className="flex-1 bg-slate-50" edges={["left", "right", "top"]}>
      <DateHeader
        selectedDate={selectedView === "Month" ? selectedMonth : selectedDate}
        showWeekPickerIcon={false}
        onPressWeekPicker={() => {}}
        showWeekHint={false}
        showDayPickerIcon={true}
        onPressDayPicker={() => {
          if (selectedView === "Week") setShowWeekPicker(true);
          else if (selectedView === "Month") setShowMonthPicker(true);
          else setShowDayPicker(true);
        }}
      />

      <ViewSelector selectedView={selectedView} onSelectView={setSelectedView} />

      <View className="flex-1">
        {selectedView === "Week" && (
          <ScrollView className="flex-1" nestedScrollEnabled>
            <WeekCalendar
              selectedDate={selectedDate}
              onDateSelect={setSelectedDate}
              showSelection={false}
              showArrows={true}
            />
            <WeeklyAgenda weekOf={selectedDate} events={events} onEventPress={handleEventPress} />
            <View className="h-8" />
          </ScrollView>
        )}

        {selectedView === "Day" && (
          <ScrollView className="flex-1" nestedScrollEnabled>
            <DayCarousel
              selectedDate={selectedDate}
              onDateSelect={setSelectedDate}
              onOpenDayPicker={() => setShowDayPicker(true)}
            />
            <DayView selectedDate={formatDate(selectedDate)} events={events} onEventPress={handleEventPress} />
            <View className="h-8" />
          </ScrollView>
        )}

        {selectedView === "Month" && (
          <ScrollView className="flex-1" nestedScrollEnabled>
            <MonthView
              selectedMonth={selectedMonth}
              events={events}
              onMonthChange={setSelectedMonth}
              onEventPress={handleEventPress}
            />
            <View className="h-8" />
          </ScrollView>
        )}

        {selectedView === "Requests" && (
          <PendingRequests events={events} onEventPress={handleEventPress} onCancelled={handleEventRescheduled} />
        )}

        {selectedView === "History" && (
          <MeetingHistory events={events} onOpenDetails={handleEventPress} />
        )}
      </View>

      {/* Details modal with Zoom link and actions */}
      <MeetingDetailsModal
        visible={showDetailsModal}
        event={selectedEvent}
        onClose={() => setShowDetailsModal(false)}
        onRequestReschedule={handleRequestReschedule}
      />

      <RescheduleEventModal
        visible={showRescheduleModal}
        onClose={() => {
          setShowRescheduleModal(false);
          setSelectedEvent(null);
        }}
        event={selectedEvent}
        onEventRescheduled={handleEventRescheduled}
      />

      {/* Day picker modal */}
      <DatePickerModal
        visible={showDayPicker}
        onClose={() => setShowDayPicker(false)}
        onConfirm={(d) => {
          handlePickDay(d);
          setShowDayPicker(false);
        }}
        initialDate={formatYMDLocal(selectedView === "Month" ? selectedMonth : selectedDate)}
        title="Pick a day"
        variant="day"
      />

      {/* Week picker modal */}
      <DatePickerModal
        visible={showWeekPicker}
        onClose={() => setShowWeekPicker(false)}
        onConfirm={(d) => {
          handlePickDay(d); // any date in that week is fine; Week view derives the week
          setShowWeekPicker(false);
        }}
        initialDate={formatYMDLocal(selectedDate)}
        title="Pick a week"
        variant="week"
        showHint
      />

      {/* Month picker modal */}
      <DatePickerModal
        visible={showMonthPicker}
        onClose={() => setShowMonthPicker(false)}
        onConfirm={(d) => {
          handlePickMonth(d); // d is first day of the chosen month
          setShowMonthPicker(false);
        }}
        initialDate={formatYMDLocal(selectedMonth)}
        title="Pick a month"
        variant="month"
      />
    </SafeAreaView>
  );
}
