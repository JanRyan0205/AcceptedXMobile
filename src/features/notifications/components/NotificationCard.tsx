import { View, Text, Pressable } from "react-native";

interface Notification {
  id: number;
  type: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
}

interface NotificationCardProps {
  notification: Notification;
}

const getNotificationIcon = (type: string) => {
  switch (type) {
    case "acceptance":
      return "🎉";
    case "deadline":
      return "⏰";
    case "social":
      return "💬";
    case "recommendation":
      return "💡";
    case "message":
      return "✉️";
    default:
      return "🔔";
  }
};

export default function NotificationCard({ notification }: NotificationCardProps) {
  const borderClass = notification.read
    ? "border border-slate-200"
    : "border-l-4 border-orange-500";

  return (
    <Pressable
      className={`bg-white p-4 rounded-xl mb-2 ${borderClass}`}
    >
      <View className="flex-row items-start">
        <Text className="text-2xl mr-3">
          {getNotificationIcon(notification.type)}
        </Text>
        <View className="flex-1">
          <Text
            className={`mb-1 ${
              notification.read
                ? "font-medium text-slate-700"
                : "font-semibold text-slate-900"
            }`}
          >
            {notification.title}
          </Text>
          <Text
            className={`text-sm mb-2 ${
              notification.read ? "text-slate-500" : "text-slate-600"
            }`}
          >
            {notification.message}
          </Text>
          <Text className="text-slate-400 text-xs">{notification.timestamp}</Text>
        </View>
        {!notification.read && (
          <View className="w-2 h-2 rounded-full bg-orange-500 mt-2" />
        )}
      </View>
    </Pressable>
  );
}
