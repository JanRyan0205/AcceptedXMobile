import { View, Text } from "react-native";
import { DUMMY_NOTIFICATIONS } from "@/constants/dummyData";
import NotificationCard from "./NotificationCard";

export default function NotificationList() {
  const unreadNotifications = DUMMY_NOTIFICATIONS.filter((n) => !n.read);
  const readNotifications = DUMMY_NOTIFICATIONS.filter((n) => n.read);

  return (
    <>
      {/* Unread Section */}
      {unreadNotifications.length > 0 && (
        <View className="px-4 mt-4">
          <Text className="text-sm font-semibold text-slate-500 mb-2">NEW</Text>
          {unreadNotifications.map((notification) => (
            <NotificationCard key={notification.id} notification={notification} />
          ))}
        </View>
      )}

      {/* Earlier Section */}
      {readNotifications.length > 0 && (
        <View className="px-4 mt-6">
          <Text className="text-sm font-semibold text-slate-500 mb-2">
            EARLIER
          </Text>
          {readNotifications.map((notification) => (
            <NotificationCard key={notification.id} notification={notification} />
          ))}
        </View>
      )}
    </>
  );
}
