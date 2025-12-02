import { View, Text, ScrollView, Animated } from "react-native";
import { useState, useEffect, useRef } from "react";

interface InlineTimePickerProps {
  visible: boolean;
  hour: string;
  minute: string;
  period: string;
  onTimeChange: (hour: string, minute: string, period: string) => void;
}

const ITEM_HEIGHT = 40;
const VISIBLE_ITEMS = 5;
const PICKER_HEIGHT = ITEM_HEIGHT * VISIBLE_ITEMS;

interface WheelPickerProps {
  data: string[];
  selectedValue: string;
  onValueChange: (value: string) => void;
}

function WheelPicker({ data, selectedValue, onValueChange }: WheelPickerProps) {
  const scrollViewRef = useRef<ScrollView>(null);
  const [currentIndex, setCurrentIndex] = useState(data.indexOf(selectedValue));

  useEffect(() => {
    const index = data.indexOf(selectedValue);
    setCurrentIndex(index);
    setTimeout(() => {
      scrollViewRef.current?.scrollTo({
        y: index * ITEM_HEIGHT,
        animated: false,
      });
    }, 100);
  }, [selectedValue, data]);

  const handleScroll = (event: any) => {
    const y = event.nativeEvent.contentOffset.y;
    const index = Math.round(y / ITEM_HEIGHT);
    setCurrentIndex(index);
  };

  const handleMomentumScrollEnd = (event: any) => {
    const y = event.nativeEvent.contentOffset.y;
    const index = Math.round(y / ITEM_HEIGHT);
    const snapTo = index * ITEM_HEIGHT;

    scrollViewRef.current?.scrollTo({ y: snapTo, animated: true });

    if (index >= 0 && index < data.length) {
      onValueChange(data[index]);
      setCurrentIndex(index);
    }
  };

  return (
    <View style={{ height: PICKER_HEIGHT, overflow: 'hidden', position: 'relative' }}>
      {/* Top fade overlay */}
      <View
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: ITEM_HEIGHT * 2,
          zIndex: 2,
          pointerEvents: 'none',
        }}
      >
        <View style={{ flex: 1, backgroundColor: '#ffffff', opacity: 0.9 }} />
        <View style={{ flex: 1, backgroundColor: '#ffffff', opacity: 0.6 }} />
      </View>

      {/* Selection highlight */}
      <View
        style={{
          position: 'absolute',
          top: ITEM_HEIGHT * 2,
          left: 0,
          right: 0,
          height: ITEM_HEIGHT,
          backgroundColor: 'transparent', // was '#f3f4f6' and covered the text
          borderTopWidth: 1,
          borderBottomWidth: 1,
          borderColor: '#e5e7eb',
          zIndex: 1,
          pointerEvents: 'none',
        }}
      />

      {/* Bottom fade overlay */}
      <View
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: ITEM_HEIGHT * 2,
          zIndex: 2,
          pointerEvents: 'none',
        }}
      >
        <View style={{ flex: 1, backgroundColor: '#ffffff', opacity: 0.6 }} />
        <View style={{ flex: 1, backgroundColor: '#ffffff', opacity: 0.9 }} />
      </View>

      <ScrollView
        ref={scrollViewRef}
        showsVerticalScrollIndicator={false}
        snapToInterval={ITEM_HEIGHT}
        decelerationRate="fast"
        onScroll={handleScroll}
        onMomentumScrollEnd={handleMomentumScrollEnd}
        scrollEventThrottle={16}
        nestedScrollEnabled={true}
        contentContainerStyle={{
          paddingVertical: ITEM_HEIGHT * 2,
        }}
      >
        {data.map((item, index) => {
          const distance = Math.abs(currentIndex - index);
          const opacity = distance === 0 ? 1 : distance === 1 ? 0.5 : distance === 2 ? 0.3 : 0.15;

          return (
            <View
              key={index}
              style={{
                height: ITEM_HEIGHT,
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <Text
                style={{
                  color: '#000000',            // force black for all items
                  fontSize: 20,
                  fontWeight: distance === 0 ? '600' : '400',
                  opacity,                     // keep visual depth via opacity
                }}
              >
                {item}
              </Text>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

export default function InlineTimePicker({
  visible,
  hour,
  minute,
  period,
  onTimeChange,
}: InlineTimePickerProps) {
  const [height] = useState(new Animated.Value(0));

  const hours = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, "0"));
  const minutes = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, "0"));
  const periods = ["AM", "PM"];

  const [selectedHour, setSelectedHour] = useState(hour);
  const [selectedMinute, setSelectedMinute] = useState(minute);
  const [selectedPeriod, setSelectedPeriod] = useState(period);

  useEffect(() => {
    Animated.timing(height, {
      toValue: visible ? 220 : 0,
      duration: 300,
      useNativeDriver: false,
    }).start();
  }, [visible]);

  useEffect(() => {
    setSelectedHour(hour);
    setSelectedMinute(minute);
    setSelectedPeriod(period);
  }, [hour, minute, period]);

  useEffect(() => {
    if (visible) {
      onTimeChange(selectedHour, selectedMinute, selectedPeriod);
    }
  }, [selectedHour, selectedMinute, selectedPeriod]);

  if (!visible) return null;

  return (
    <Animated.View style={{ height, overflow: 'hidden' }}>
      <View style={{ backgroundColor: '#ffffff', paddingVertical: 10, paddingHorizontal: 16, borderTopWidth: 1, borderTopColor: '#e5e7eb' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
          {/* Hour Picker */}
          <View style={{ flex: 1 }}>
            <WheelPicker
              data={hours}
              selectedValue={selectedHour}
              onValueChange={setSelectedHour}
            />
          </View>

          {/* Colon Separator */}
          <View style={{ width: 16, alignItems: 'center' }}>
            <Text style={{ color: '#000000', fontSize: 20, fontWeight: '400', marginTop: ITEM_HEIGHT * 2 }}>:</Text>
          </View>

          {/* Minute Picker */}
          <View style={{ flex: 1 }}>
            <WheelPicker
              data={minutes}
              selectedValue={selectedMinute}
              onValueChange={setSelectedMinute}
            />
          </View>

          {/* Spacer */}
          <View style={{ width: 20 }} />

          {/* Period Picker */}
          <View style={{ width: 60 }}>
            <WheelPicker
              data={periods}
              selectedValue={selectedPeriod}
              onValueChange={setSelectedPeriod}
            />
          </View>
        </View>
      </View>
    </Animated.View>
  );
}
