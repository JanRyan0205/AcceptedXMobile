import "../global.css";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { ActivityIndicator, View } from "react-native";
import { AuthProvider } from "@/contexts/AuthProvider";
import QueryProvider from "@/contexts/QueryProvider";
export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    "Tiempos Headline": require("../src/assets/fonts/TiemposHeadline-Regular.otf"),
    "Tiempos Headline Light": require("../src/assets/fonts/TiemposHeadline-Light.otf"),
    "Tiempos Headline Medium": require("../src/assets/fonts/TiemposHeadline-Medium.otf"),
    "Tiempos Headline Bold": require("../src/assets/fonts/TiemposHeadline-Bold.otf"),
  });

  // Show loading screen until fonts are loaded
  if (!fontsLoaded && !fontError) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' }}>
        <ActivityIndicator size="large" color="#14b8a6" />
      </View>
    );
  }

  // Log if there's an error
  if (fontError) {
    console.error("Font loading error:", fontError);
  }

  return (
    <SafeAreaProvider>
      <QueryProvider>
        <AuthProvider>
          <StatusBar style="dark" translucent={true} backgroundColor="transparent" />
          <Stack screenOptions={{ headerShown: false }} />
        </AuthProvider>
      </QueryProvider>
    </SafeAreaProvider>
  );
}