import { View, Text, Pressable } from "react-native";

interface AuthTabsProps {
  activeTab: "Login" | "Signup";
  onTabChange: (tab: "Login" | "Signup") => void;
}

export default function AuthTabs({ activeTab, onTabChange }: AuthTabsProps) {
  return (
    <View className="mt-2 flex-row items-center justify-center">
      <Pressable
        onPress={() => onTabChange("Login")}
        className={`mr-6 pb-2 ${
          activeTab === "Login" ? "border-b-2 border-slate-200" : ""
        }`}
      >
        <Text
          className={`${
            activeTab === "Login" ? "text-white" : "text-slate-400"
          } font-medium`}
        >
          Login
        </Text>
      </Pressable>

      <Pressable
        onPress={() => onTabChange("Signup")}
        className={`pb-2 ${
          activeTab === "Signup" ? "border-b-2 border-slate-200" : ""
        }`}
      >
        <Text
          className={`${
            activeTab === "Signup" ? "text-white" : "text-slate-400"
          } font-medium`}
        >
          Signup
        </Text>
      </Pressable>
    </View>
  );
}
