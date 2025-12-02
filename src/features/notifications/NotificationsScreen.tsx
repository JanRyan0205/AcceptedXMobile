import { ScrollView, View, Text, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Import components from this feature
import NotificationList from "./components/NotificationList";

export default function NotificationsScreen() {
  return (
    <SafeAreaView className="flex-1 bg-slate-50" edges={['left', 'right', 'top']}>
      {/* Header */}
      <View className="bg-white border-b border-slate-200 px-6 py-4">
        <View className="flex-row items-center justify-between">
          <Text className="text-2xl font-bold text-slate-900">
            Notifications
          </Text>
          <Pressable>
            <Text className="text-orange-500 font-medium">Mark all read</Text>
          </Pressable>
        </View>
      </View>

      <ScrollView className="flex-1">
        {/* <NotificationList /> */}
        <View className="h-6" />
      </ScrollView>
    </SafeAreaView>
  );
}
