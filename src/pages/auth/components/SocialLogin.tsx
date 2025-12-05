import { View, Text, Pressable } from "react-native";

export default function SocialLogin() {
  return (
    <>
      {/* Divider */}
      <View className="flex-row items-center my-6">
        <View className="flex-1 h-px bg-slate-200" />
        <Text className="mx-4 text-slate-400">OR</Text>
        <View className="flex-1 h-px bg-slate-200" />
      </View>

      {/* Google sign-in */}
      <Pressable className="border border-slate-300 rounded-xl h-12 items-center justify-center">
        <Text className="text-slate-700 font-medium">
          Sign in with Google
        </Text>
      </Pressable>
    </>
  );
}
