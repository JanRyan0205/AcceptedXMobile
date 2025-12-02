import { View, Text } from "react-native";

interface GreetingSectionProps {
  userName: string;
}

export default function GreetingSection({ userName }: GreetingSectionProps) {
  return (
    <View className="px-6 py-6 bg-white">
      <Text className="text-2xl text-slate-900">
        Hi <Text className="text-orange-500 font-semibold">{userName},</Text>
      </Text>
      <Text className="text-base text-blue-600 font-medium mt-1">
        What would you like to do?
      </Text>
    </View>
  );
}
