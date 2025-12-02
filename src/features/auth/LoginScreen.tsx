import { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useAuth } from "../../contexts/AuthContext";

// Import components from this feature
import AuthHeader from "./components/AuthHeader";
import AuthTabs from "./components/AuthTabs";
import AuthForm from "./components/AuthForm";
import SocialLogin from "./components/SocialLogin";

export default function LoginScreen() {
  const router = useRouter();
  const { login, isLoggingIn, isGoogleLoggingIn } = useAuth();
  const [activeTab, setActiveTab] = useState<"Login" | "Signup">("Login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async () => {
    // Validation
    if (!email.trim()) {
      Alert.alert("Error", "Email is required.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      Alert.alert("Error", "Please enter a valid email address.");
      return;
    }

    if (!password.trim()) {
      Alert.alert("Error", "Password is required.");
      return;
    }

    if (password.length < 6) {
      Alert.alert("Error", "Password must be at least 6 characters.");
      return;
    }

    try {
      if (activeTab === "Login") {
        // Login
        const response = await login(email, password);

        if (response?.response === "success") {
          Alert.alert("Success", "Login successful!");
          router.replace("/(tabs)/home");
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
    <SafeAreaView className="flex-1 bg-slate-900" edges={['left', 'right', 'top']}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        {/* Header */}
        <View className="bg-slate-900">
          <AuthHeader />
          <AuthTabs activeTab={activeTab} onTabChange={setActiveTab} />
        </View>

        {/* Content sheet */}
        <View className="flex-1 bg-white -mt-6 px-6 py-6">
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
            disabled={isLoggingIn || isGoogleLoggingIn}
            className={`mt-6 h-12 rounded-full items-center justify-center ${
              isLoggingIn || isGoogleLoggingIn ? "bg-orange-300" : "bg-orange-500"
            }`}
          >
            {isLoggingIn ? (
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
  );
}
