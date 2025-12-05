import { View, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface ProfileStrengthBarProps {
  strength: "Novice" | "Beginner" | "Intermediate" | "Advanced" | "Expert";
}

export default function ProfileStrengthBar({ strength }: ProfileStrengthBarProps) {
  const strengthLevels = ["Novice", "Beginner", "Intermediate", "Advanced", "Expert"];
  const currentIndex = strengthLevels.indexOf(strength);

  return (
    <View className="bg-white px-6 py-4 border-b border-slate-200">
      <Text className="text-md mb-3">
        Profile Strength: <Text className="font-semibold">{strength}</Text>
      </Text>

      <View className="relative">
        {/* Background line - h-2 (8px) needs top: 16 */}
        <View className="absolute left-5 right-5 h-2 bg-slate-200" style={{ top: 16 }} />

        {/* Progress line */}
        <View
          className="absolute left-5 h-2 bg-slate-900"
          style={{
            top: 16,
            width: currentIndex === 0 ? 0 : `${(currentIndex / (strengthLevels.length - 1)) * 100}%`
          }}
        />

        {/* Icons */}
        <View className="flex-row items-center justify-between w-full">
          {strengthLevels.map((level, index) => (
            <View key={level} className="items-center">
              <View
                className={`w-10 h-10 rounded-full items-center justify-center ${
                  index <= currentIndex ? "bg-slate-900" : "bg-slate-200"
                }`}
              >
                {index < currentIndex ? (
                  <Ionicons name="checkmark" size={20} color="white" />
                ) : index === currentIndex ? (
                  <Ionicons name="lock-open" size={18} color="white" />
                ) : index === strengthLevels.length - 1 ? (
                  <Ionicons name="star" size={18} color="#94a3b8" />
                ) : (
                  <Ionicons name="lock-closed" size={18} color="#94a3b8" />
                )}
              </View>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}