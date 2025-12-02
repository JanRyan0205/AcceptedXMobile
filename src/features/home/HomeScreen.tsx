import { View, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Import components
import HomeHeader from "./components/HomeHeader";
import ProfileStrengthBar from "./components/ProfileStrengthBar";
import WelcomeBanner from "./components/WelcomeBanner";
import GreetingSection from "./components/GreetingSection";
import ActionCards from "./components/ActionCards";

export default function HomeScreen() {
  return (
    <SafeAreaView className="flex-1 bg-slate-50" edges={['left', 'right', 'top']}>
      <ScrollView className="flex-1">
        <HomeHeader />
        <ProfileStrengthBar strength="Novice" />
        <WelcomeBanner userName="Name" />
        <GreetingSection userName="Name" />
        <ActionCards />
        <View className="h-8" />
      </ScrollView>
    </SafeAreaView>
  );
}
