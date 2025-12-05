import { useEffect, useRef, useState } from "react";
import { Modal, View, Text, TouchableOpacity, ScrollView, Pressable, StyleSheet } from "react-native";

type Period = "AM" | "PM";

interface TimeTriple {
  hour: string;    // "01".."12"
  minute: string;  // "00".."59"
  period: Period;  // "AM" | "PM"
}

interface TimeRangePickerModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: (r: {
    startHour: string; startMinute: string; startPeriod: Period;
    endHour: string; endMinute: string; endPeriod: Period;
  }) => void;
  initialStart: TimeTriple;
  initialEnd: TimeTriple;
  title?: string;
  accentColor?: string; // default orange
}

const ITEM_HEIGHT = 40;

function Wheel({
  data,
  value,
  onChange,
}: {
  data: string[];
  value: string;
  onChange: (v: string) => void;
}) {
  const ref = useRef<ScrollView>(null);
  const [index, setIndex] = useState(Math.max(0, data.indexOf(value)));

  // jump to initial value on open
  useEffect(() => {
    const i = Math.max(0, data.indexOf(value));
    setIndex(i);
    setTimeout(() => {
      ref.current?.scrollTo({ y: i * ITEM_HEIGHT, animated: false });
    }, 0);
  }, [value, data.join("|")]);

  const onScrollEnd = (e: any) => {
    const y = e.nativeEvent.contentOffset.y;
    const i = Math.round(y / ITEM_HEIGHT);
    const snap = Math.max(0, Math.min(i, data.length - 1));
    ref.current?.scrollTo({ y: snap * ITEM_HEIGHT, animated: true });
    setIndex(snap);
    onChange(data[snap]);
  };

  return (
    <View style={{ height: ITEM_HEIGHT * 5, overflow: "hidden", position: "relative" }}>
      {/* selection band */}
      <View
        pointerEvents="none"
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: ITEM_HEIGHT * 2,
          height: ITEM_HEIGHT,
          borderTopWidth: 1,
          borderBottomWidth: 1,
          borderColor: "#e5e7eb",
          backgroundColor: "transparent",
          zIndex: 1,
        }}
      />
      <ScrollView
        ref={ref}
        showsVerticalScrollIndicator={false}
        snapToInterval={ITEM_HEIGHT}
        decelerationRate="fast"
        onScrollEndDrag={onScrollEnd}
        onMomentumScrollEnd={onScrollEnd}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingVertical: ITEM_HEIGHT * 2 }}
      >
        {data.map((it, i) => {
          const dist = Math.abs(index - i);
          const opacity = dist === 0 ? 1 : dist === 1 ? 0.55 : dist === 2 ? 0.35 : 0.2;
          return (
            <View key={it + i} style={{ height: ITEM_HEIGHT, alignItems: "center", justifyContent: "center" }}>
              <Text style={{ fontSize: 20, color: "#111827", fontWeight: dist === 0 ? "700" : "400", opacity }}>
                {it}
              </Text>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

export default function TimeRangePickerModal({
  visible,
  onClose,
  onConfirm,
  initialStart,
  initialEnd,
  title = "Pick a time range",
  accentColor = "#f97316",
}: TimeRangePickerModalProps) {
  const hours = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, "0"));
  const minutes = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, "0"));
  const periods: Period[] = ["AM", "PM"];

  const [sHour, setSHour] = useState(initialStart.hour);
  const [sMinute, setSMinute] = useState(initialStart.minute);
  const [sPeriod, setSPeriod] = useState<Period>(initialStart.period);

  const [eHour, setEHour] = useState(initialEnd.hour);
  const [eMinute, setEMinute] = useState(initialEnd.minute);
  const [ePeriod, setEPeriod] = useState<Period>(initialEnd.period);

  useEffect(() => {
    if (visible) {
      setSHour(initialStart.hour);
      setSMinute(initialStart.minute);
      setSPeriod(initialStart.period);
      setEHour(initialEnd.hour);
      setEMinute(initialEnd.minute);
      setEPeriod(initialEnd.period);
    }
  }, [visible, initialStart.hour, initialStart.minute, initialStart.period, initialEnd.hour, initialEnd.minute, initialEnd.period]);

  const confirm = () =>
    onConfirm({
      startHour: sHour,
      startMinute: sMinute,
      startPeriod: sPeriod,
      endHour: eHour,
      endMinute: eMinute,
      endPeriod: ePeriod,
    });

  if (!visible) return null;

  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        {/* Backdrop (separate touch target) */}
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        {/* Card */}
        <View style={styles.card}>
          {/* Header */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              paddingHorizontal: 20,
              paddingVertical: 14,
              borderBottomWidth: 1,
              borderBottomColor: "#E5E7EB",
            }}
          >
            <TouchableOpacity onPress={onClose} style={{ padding: 4 }}>
              <Text style={{ color: accentColor, fontSize: 16, fontWeight: "600" }}>Cancel</Text>
            </TouchableOpacity>
            <Text style={{ color: "#111827", fontSize: 17, fontWeight: "700" }}>{title}</Text>
            <TouchableOpacity onPress={confirm} style={{ padding: 4 }}>
              <Text style={{ color: accentColor, fontSize: 16, fontWeight: "600" }}>Done</Text>
            </TouchableOpacity>
          </View>

          {/* Body */}
          <View style={{ paddingHorizontal: 16, paddingVertical: 16 }}>
            <View style={{ flexDirection: "row", gap: 16 }}>
              {/* START */}
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 12, color: "#64748b", fontWeight: "700", marginBottom: 8 }}>
                  START TIME
                </Text>
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <View style={{ flex: 1 }}>
                    <Wheel data={hours} value={sHour} onChange={setSHour} />
                  </View>
                  <Text style={{ width: 16, textAlign: "center", fontSize: 18, color: "#111827" }}>:</Text>
                  <View style={{ flex: 1 }}>
                    <Wheel data={minutes} value={sMinute} onChange={setSMinute} />
                  </View>
                  <View style={{ width: 64, marginLeft: 8 }}>
                    <Wheel data={periods} value={sPeriod} onChange={(v) => setSPeriod(v as Period)} />
                  </View>
                </View>
              </View>

              {/* END */}
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 12, color: "#64748b", fontWeight: "700", marginBottom: 8 }}>
                  END TIME
                </Text>
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <View style={{ flex: 1 }}>
                    <Wheel data={hours} value={eHour} onChange={setEHour} />
                  </View>
                  <Text style={{ width: 16, textAlign: "center", fontSize: 18, color: "#111827" }}>:</Text>
                  <View style={{ flex: 1 }}>
                    <Wheel data={minutes} value={eMinute} onChange={setEMinute} />
                  </View>
                  <View style={{ width: 64, marginLeft: 8 }}>
                    <Wheel data={periods} value={ePeriod} onChange={(v) => setEPeriod(v as Period)} />
                  </View>
                </View>
              </View>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.3)",
    alignItems: "center",
    justifyContent: "center",
  },
  card: {
    width: "92%",
    maxWidth: 420,
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    overflow: "hidden",
    // subtle shadow/elevation
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
});