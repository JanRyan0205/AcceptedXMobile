import { View, Text } from "react-native";

export default function AuthHeader() {
  return (
    <View className="pt-8 pb-4 px-6 bg-slate-900 items-center justify-center">
      <Text className="text-slate-300 text-[11px] tracking-widest uppercase">
        Where dreams meet strategy
      </Text>

      <View className="flex-row items-baseline mt-2">
        <Text className="text-white text-3xl font-semibold">
          Welcome to Accepted
        </Text>
        <Text className="text-3xl font-semibold text-emerald-400">X</Text>
      </View>
    </View>
  );
}
