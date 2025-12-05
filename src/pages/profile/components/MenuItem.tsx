import { View, Text, Pressable } from "react-native";

interface MenuItemProps {
  icon: string;
  title: string;
  subtitle: string;
  onPress?: () => void;
}

export default function MenuItem({ icon, title, subtitle, onPress }: MenuItemProps) {
  return (
    <Pressable
      onPress={onPress}
      className="bg-white p-4 rounded-xl mb-2 border border-slate-200 flex-row items-center"
    >
      <Text className="text-2xl mr-4">{icon}</Text>
      <View className="flex-1">
        <Text className="font-semibold text-slate-900">{title}</Text>
        <Text className="text-slate-500 text-sm mt-0.5">{subtitle}</Text>
      </View>
      <Text className="text-slate-400">›</Text>
    </Pressable>
  );
}
