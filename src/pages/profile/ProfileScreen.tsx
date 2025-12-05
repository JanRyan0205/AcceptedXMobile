import { ScrollView, View, Text, Pressable, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useAuth } from '@/contexts/AuthProvider';

// Import components from this feature
import ProfileCard from "./components/ProfileCard";
import MenuList from "./components/MenuList";

export default function ProfileScreen() {
  const router = useRouter();
  const { logout, user } = useAuth();

  const handleLogout = async () => {
    try {
      // Call the logout function from AuthContext
      await logout();
      // Navigate to login after successful logout
      router.replace("/(auth)/login");
    } catch (error) {
      Alert.alert("Logout Error", "Failed to logout. Please try again.");
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-slate-50" edges={['left', 'right', 'top']}>
      {/* Header */}
      <View className="bg-white border-b border-slate-200 px-6 py-4">
        <Text className="text-2xl font-bold text-slate-900">Profile</Text>
      </View>

      <ScrollView className="flex-1">
        {/* <ProfileCard />
        <MenuList /> */}

        {/* Logout Button */}
        <View className="px-4 mt-6 mb-8">
          <Pressable
            onPress={handleLogout}
            className="bg-red-50 border border-red-200 p-4 rounded-xl items-center"
          >
            <Text className="text-red-600 font-semibold">Logout</Text>
          </Pressable>
        </View>

        <View className="h-6" />
      </ScrollView>
    </SafeAreaView>
  );
}
