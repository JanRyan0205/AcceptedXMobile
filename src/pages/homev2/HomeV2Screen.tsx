import { View, ScrollView, StatusBar } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Import components
import CalendarHeader from "./components/CalendarHeader";
import UpcomingEvents from "./components/UpcomingEvents";
import OpportunitiesList from "./components/OpportunitiesList";

export default function HomeV2Screen() {
  return (
    <SafeAreaView className="flex-1 bg-slate-50" edges={['left', 'right', 'top']}>
      <StatusBar barStyle="light-content" />
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 24 }}
      >
        <CalendarHeader />

        {/* Content sections with improved spacing */}
        <View className="mt-2">
          <UpcomingEvents />
        </View>

        <View className="mt-2">
          <OpportunitiesList />
        </View>

        {/* Bottom padding for better scroll experience */}
        <View className="h-6" />
      </ScrollView>
    </SafeAreaView>
  );
}
