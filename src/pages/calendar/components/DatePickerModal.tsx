import { View, Text, TouchableOpacity, Modal } from "react-native";
import { useState, useEffect } from "react";
import { Calendar, DateData } from "react-native-calendars";
import { ChevronLeft, ChevronRight } from "lucide-react-native";

interface DatePickerModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: (date: string) => void;
  initialDate: string;
  title?: string;
  variant?: "day" | "week" | "month"; // <- added "month"
  showHint?: boolean;
  accentColor?: string;
}

export default function DatePickerModal({
  visible,
  onClose,
  onConfirm,
  initialDate,
  title = "Select Date",
  variant = "day",
  showHint = false,
  accentColor = "#f97316",
}: DatePickerModalProps) {
  const [selectedDate, setSelectedDate] = useState(initialDate);

  useEffect(() => {
    if (visible) setSelectedDate(initialDate);
  }, [visible, initialDate]);

  const handleConfirm = () => {
    onConfirm(selectedDate);
    onClose();
  };

  const toDate = (iso: string) => {
    const [y, m, d] = iso.split("-").map(Number);
    return new Date(y, m - 1, d, 0, 0, 0, 0);
  };
  const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const startOfWeek = (d: Date) => {
    const base = new Date(d);
    base.setHours(0, 0, 0, 0);
    const s = new Date(base);
    s.setDate(base.getDate() - base.getDay());
    return s;
  };

  // MONTH picker: pick a month (returns first day of month)
  if (variant === "month") {
    const init = toDate(selectedDate);
    const [year, setYear] = useState(init.getFullYear());
    const [monthIdx, setMonthIdx] = useState(init.getMonth()); // 0..11
    const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

    useEffect(() => {
      if (visible) {
        const d = toDate(initialDate);
        setYear(d.getFullYear());
        setMonthIdx(d.getMonth());
      }
    }, [visible, initialDate]);

    const confirmMonth = () => {
      const first = new Date(year, monthIdx, 1);
      onConfirm(ymd(first));
      onClose();
    };

    return (
      <Modal visible={visible} animationType="fade" transparent onRequestClose={onClose}>
        <TouchableOpacity activeOpacity={1} onPress={onClose} style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.3)", alignItems: "center", justifyContent: "center" }}>
          <TouchableOpacity activeOpacity={1} onPress={(e) => e.stopPropagation()} style={{ width: "92%", maxWidth: 420, backgroundColor: "#FFFFFF", borderRadius: 20, overflow: "hidden" }}>
            {/* Header */}
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: "#E5E7EB" }}>
              <TouchableOpacity onPress={onClose} style={{ padding: 4 }}>
                <Text style={{ color: accentColor, fontSize: 16, fontWeight: "600" }}>Cancel</Text>
              </TouchableOpacity>
              <Text style={{ color: "#222222", fontSize: 17, fontWeight: "700" }}>{title}</Text>
              <TouchableOpacity onPress={confirmMonth} style={{ padding: 4 }}>
                <Text style={{ color: accentColor, fontSize: 16, fontWeight: "600" }}>Done</Text>
              </TouchableOpacity>
            </View>

            {/* Year controls */}
            <View style={{ paddingHorizontal: 16, paddingTop: 12 }}>
              <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                <TouchableOpacity onPress={() => setYear((y) => y - 1)} style={{ padding: 8 }}>
                  <ChevronLeft size={20} color={accentColor} />
                </TouchableOpacity>
                <Text style={{ fontSize: 18, fontWeight: "700", color: "#1f2937" }}>{year}</Text>
                <TouchableOpacity onPress={() => setYear((y) => y + 1)} style={{ padding: 8 }}>
                  <ChevronRight size={20} color={accentColor} />
                </TouchableOpacity>
              </View>

              {/* Months grid */}
              <View style={{ flexDirection: "row", flexWrap: "wrap", paddingBottom: 16 }}>
                {months.map((m, idx) => {
                  const selected = idx === monthIdx;
                  return (
                    <TouchableOpacity
                      key={m}
                      onPress={() => setMonthIdx(idx)}
                      activeOpacity={0.9}
                      style={{
                        width: "33.3333%",
                        padding: 8,
                      }}
                    >
                      <View
                        style={{
                          height: 44,
                          borderRadius: 10,
                          alignItems: "center",
                          justifyContent: "center",
                          backgroundColor: selected ? accentColor : "#F3F4F6",
                        }}
                      >
                        <Text style={{ color: selected ? "#fff" : "#1f2937", fontWeight: "700" }}>{m}</Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    );
  }

  // WEEK picker with continuous Sun–Sat "period" bar
  if (variant === "week") {
    const sel = toDate(selectedDate);
    const weekStart = startOfWeek(sel);
    const marked: Record<string, any> = {};
    for (let i = 0; i < 7; i++) {
      const d = new Date(weekStart);
      d.setDate(weekStart.getDate() + i);
      const key = ymd(d);
      marked[key] = { startingDay: i === 0, endingDay: i === 6, color: "#E8E9FF", textColor: "#222222" };
    }

    return (
      <Modal visible={visible} animationType="fade" transparent onRequestClose={onClose}>
        <TouchableOpacity activeOpacity={1} onPress={onClose} style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.3)", alignItems: "center", justifyContent: "center" }}>
          <TouchableOpacity activeOpacity={1} onPress={(e) => e.stopPropagation()} style={{ width: "92%", maxWidth: 420, backgroundColor: "#FFFFFF", borderRadius: 20, overflow: "hidden" }}>
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: "#E5E7EB" }}>
              <TouchableOpacity onPress={onClose} style={{ padding: 4 }}><Text style={{ color: accentColor, fontSize: 16, fontWeight: "600" }}>Cancel</Text></TouchableOpacity>
              <Text style={{ color: "#222222", fontSize: 17, fontWeight: "700" }}>{title}</Text>
              <TouchableOpacity onPress={handleConfirm} style={{ padding: 4 }}><Text style={{ color: accentColor, fontSize: 16, fontWeight: "600" }}>Done</Text></TouchableOpacity>
            </View>


            <View style={{ paddingHorizontal: 12, paddingVertical: 12 }}>
              <Calendar
                current={selectedDate}
                onDayPress={(d) => setSelectedDate(d.dateString)}
                markedDates={marked}
                markingType="period"
                theme={{
                  calendarBackground: "#FFFFFF",
                  textSectionTitleColor: "#6b7280",
                  todayTextColor: accentColor,
                  dayTextColor: "#222222",
                  textDisabledColor: "#cbd5e1",
                  monthTextColor: "#222222",
                  textDayFontWeight: "500",
                  textMonthFontWeight: "700",
                  textDayHeaderFontWeight: "600",
                  textDayFontSize: 16,
                  textMonthFontSize: 18,
                  textDayHeaderFontSize: 13,
                }}
                renderArrow={(direction) => (direction === "left" ? <ChevronLeft size={20} color={accentColor} /> : <ChevronRight size={20} color={accentColor} />)}
              />
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    );
  }

  // DAY picker: centered modal, single rounded-day highlight (consistent with week style)
  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onClose}>
      <TouchableOpacity activeOpacity={1} onPress={onClose} style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.3)", alignItems: "center", justifyContent: "center" }}>
        <TouchableOpacity activeOpacity={1} onPress={(e) => e.stopPropagation()} style={{ width: "92%", maxWidth: 420, backgroundColor: "#FFFFFF", borderRadius: 20, overflow: "hidden" }}>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: "#E5E7EB" }}>
            <TouchableOpacity onPress={onClose} style={{ padding: 4 }}><Text style={{ color: accentColor, fontSize: 16, fontWeight: "600" }}>Cancel</Text></TouchableOpacity>
            <Text style={{ color: "#222222", fontSize: 17, fontWeight: "700" }}>Pick a day</Text>
            <TouchableOpacity onPress={handleConfirm} style={{ padding: 4 }}><Text style={{ color: accentColor, fontSize: 16, fontWeight: "600" }}>Done</Text></TouchableOpacity>
          </View>

          <View style={{ paddingHorizontal: 12, paddingVertical: 12 }}>
            <Calendar
              current={selectedDate}
              onDayPress={(d) => setSelectedDate(d.dateString)}
              theme={{
                calendarBackground: "#FFFFFF",
                textSectionTitleColor: "#6b7280",
                todayTextColor: accentColor,
                dayTextColor: "#222222",
                textDisabledColor: "#cbd5e1",
                monthTextColor: "#222222",
                textDayFontWeight: "500",
                textMonthFontWeight: "700",
                textDayHeaderFontWeight: "600",
                textDayFontSize: 16,
                textMonthFontSize: 18,
                textDayHeaderFontSize: 13,
              }}
              renderArrow={(direction) =>
                direction === "left" ? <ChevronLeft size={20} color={accentColor} /> : <ChevronRight size={20} color={accentColor} />
              }
              dayComponent={({ date, state, onPress }) => {
                const isSelected = date.dateString === selectedDate;
                const textColor =
                  isSelected ? "#ffffff" : state === "disabled" ? "#94a3b8" : "#222222";

                return (
                  <TouchableOpacity
                    onPress={() => {
                      setSelectedDate(date.dateString);
                      onPress?.(date);
                    }}
                    activeOpacity={0.9}
                    style={{
                      height: 48, // slightly larger cell
                      alignItems: "center",
                      justifyContent: "center",
                      position: "relative",
                    }}
                  >
                    {/* Wider orange highlight */}
                    {isSelected && (
                      <View
                        pointerEvents="none"
                        style={{
                          position: "absolute",
                          width: 40, // increase width here (default ~32)
                          height: 40, // increase height to match
                          backgroundColor: accentColor,
                          borderRadius: 10, // rounded corners
                          alignSelf: "center",
                        }}
                      />
                    )}
                    <Text
                      style={{
                        color: textColor,
                        fontWeight: isSelected ? "700" : "500",
                        zIndex: 1,
                      }}
                    >
                      {date.day}
                    </Text>
                  </TouchableOpacity>
                );
              }}

            />
          </View>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
}
