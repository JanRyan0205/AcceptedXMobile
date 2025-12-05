import { View } from "react-native";
import MenuItem from "./MenuItem";

const MENU_ITEMS = [
  { id: 1, icon: "📝", title: "My Applications", subtitle: "8 applications" },
  { id: 2, icon: "⭐", title: "Saved Colleges", subtitle: "12 saved" },
  { id: 3, icon: "📊", title: "My Statistics", subtitle: "View your profile" },
  { id: 4, icon: "🎯", title: "Goals & Deadlines", subtitle: "5 upcoming" },
  { id: 5, icon: "💬", title: "Messages", subtitle: "3 unread" },
  { id: 6, icon: "⚙️", title: "Settings", subtitle: "App preferences" },
];

export default function MenuList() {
  return (
    <View className="mt-4 px-4">
      {MENU_ITEMS.map((item) => (
        <MenuItem
          key={item.id}
          icon={item.icon}
          title={item.title}
          subtitle={item.subtitle}
        />
      ))}
    </View>
  );
}
