import { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";

// Import components
import AuthHeader from "../components/AuthHeader";
import AuthTabs from "../components/AuthTabs";
import AuthForm from "../components/AuthForm";
import SocialLogin from "../components/SocialLogin";

// Import hooks
import { useLogin } from "../hooks/useLogin";
import { useCheckScore } from "../hooks/useCheckScore";

export default function LoginScreen() {
  const router = useRouter();
  const { login, isLoading } = useLogin();
  const { checkUserScore } = useCheckScore();

  const [activeTab, setActiveTab] = useState<"Login" | "Signup">("Login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async () => {
    try {
      if (activeTab === "Login") {
        // Login
        const response = await login({ email, password });

        if (response?.success && response?.user) {
          const userId = response.user.id;

          // Check if user has completed the score form
          try {
            const hasScore = await checkUserScore(userId);
            const formTracker = response.user.formTracker;

            if (hasScore) {
              // User has score, go to home
              Alert.alert("Success", "Login successful!");
              router.replace("/(tabs)/home");
            } else if (formTracker === false || formTracker === 'false' || formTracker === 0) {
              // No score and form_tracker is false - redirect to application form
              Alert.alert(
                "Welcome!",
                "Please complete your profile to get your AcceptedX score.",
                [
                  {
                    text: "Get Started",
                    onPress: () => router.replace("/application-form"),
                  },
                ]
              );
            } else {
              // Default to home if unclear
              Alert.alert("Success", "Login successful!");
              router.replace("/(tabs)/home");
            }
          } catch (error) {
            // If score check fails, check form_tracker
            const formTracker = response.user.formTracker;

            if (formTracker === false || formTracker === 'false' || formTracker === 0) {
              // Redirect to application form
              Alert.alert(
                "Welcome!",
                "Please complete your profile to get your AcceptedX score.",
                [
                  {
                    text: "Get Started",
                    onPress: () => router.replace("/application-form"),
                  },
                ]
              );
            } else {
              // Default to home
              Alert.alert("Success", "Login successful!");
              router.replace("/(tabs)/home");
            }
          }
        }
      } else {
        // Signup - you can implement this later
        Alert.alert("Info", "Signup functionality coming soon!");
      }
    } catch (error: any) {
      console.error("Auth error:", error);
      Alert.alert("Error", error.message || "Authentication failed. Please try again.");
    }
  };

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor="#0f172a" />

      <SafeAreaView className="flex-1 bg-slate-900" edges={['left', 'right', 'top']}>
        <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
          {/* Header */}
          <View className="bg-slate-900 pb-6">
            <AuthHeader />
            <AuthTabs activeTab={activeTab} onTabChange={setActiveTab} />
          </View>

          {/* Content sheet */}
          <View className="flex-1 bg-white rounded-t-3xl px-6 py-6">
            <Text className="text-2xl font-semibold text-slate-900 mb-4">
              {activeTab}
            </Text>

            <AuthForm
              email={email}
              password={password}
              showPassword={showPassword}
              onEmailChange={setEmail}
              onPasswordChange={setPassword}
              onTogglePassword={() => setShowPassword((p) => !p)}
            />

            <SocialLogin />

            {/* Primary button */}
            <TouchableOpacity
              onPress={handleSubmit}
              disabled={isLoading}
              className={`mt-6 h-12 rounded-full items-center justify-center ${
                isLoading ? "bg-orange-300" : "bg-orange-500"
              }`}
            >
              {isLoading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text className="text-white font-semibold">
                  {activeTab === "Login" ? "Log In" : "Sign Up"}
                </Text>
              )}
            </TouchableOpacity>

            <View className="h-20" />
          </View>
        </ScrollView>
      </SafeAreaView>
    </>
  );
}
