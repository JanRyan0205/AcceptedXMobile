import { View, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface WelcomeBannerProps {
  userName: string;
}

export default function WelcomeBanner({ userName }: WelcomeBannerProps) {
  return (
    <View className="bg-white mx-6 mt-4 p-4 rounded-2xl border border-slate-200 flex-row items-center">
      <View className="w-12 h-12 bg-emerald-400 rounded-2xl items-center justify-center mr-4">
        <Ionicons name="school" size={24} color="white" />
      </View>

      <View className="flex-1">
        <Text className="text-md font-semibold mb-1">
          Get your AcceptedX Score
        </Text>
        <Text className="text-sm leading-4">
          Similar to a credit score, an AcceptedX Score will help you understand how competitive you are to your top choice schools and how you can improve your educational profile and strategy.
        </Text>
      </View>
    </View>
  );
}
