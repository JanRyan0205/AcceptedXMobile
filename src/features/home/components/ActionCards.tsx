import { memo } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

interface ActionCardProps {
  icon: keyof typeof Ionicons.glyphMap;
  iconBackgroundColor: string;
  category: string;
  title: string;
  description: string;
  onPress?: () => void;
}

const ActionCard = memo(function ActionCard({
  icon,
  iconBackgroundColor,
  category,
  title,
  description,
  onPress,
}: ActionCardProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      accessibilityRole="button"
      className="bg-white mx-6 mt-4 p-4 rounded-2xl border border-slate-200"
      activeOpacity={0.7}
    >
      <View className=" gap-4">
        {/* Row 1 */}
        <View className="flex-row gap-2">
          <View className="flex-[1.5] justify-center items-center">
            <View className="w-12 h-12 rounded-2xl items-center justify-center" style={{ backgroundColor: iconBackgroundColor }}>
              <Ionicons name={icon} size={24} color="white" />
            </View>
          </View>

          <View className="flex-[7] justify-center">
            <Text className="text-md font-semibold mb-1">
              {category}
            </Text>
          </View>
        </View>

        {/* Row 2 */}
        <View className="">
          <Text className="text-xl font-bold mb-1">
            {title}
          </Text>
          <Text className="text-md text-slate-600">
            {description}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
});

export default function ActionCards() {
  const router = useRouter();

  return (
    <>

      <ActionCard
        icon="school"
        iconBackgroundColor="#4ade80"
        category="AcceptedX Score"
        title="Get my educational credit score"
        description="Understand how competitive you are to your top choice schools"
        onPress={() => {
          router.push("/(tabs)/search");
        }}
      />

      <ActionCard
        icon="school"
        iconBackgroundColor="#a855f7"
        category="Essay"
        title="Write my college essay"
        description="Score and optimize your personal and supplemental essays"
        onPress={() => {
          console.log("Navigate to Essay");
        }}
      />

      <ActionCard
        icon="school"
        iconBackgroundColor="#4ade80"
        category="College"
        title="Make my college list"
        description="Select your top choice schools and see where you stand"
        onPress={() => {
          console.log("Navigate to College Research");
        }}
      />
      <ActionCard
        icon="school"
        iconBackgroundColor="#4ade80"
        category="Library & My Plan"
        title="Create my strategy"
        description="View extracurriculars in the library and curate a plan of action"
        onPress={() => {
          console.log("Navigate to College Research");
        }}
      />
      <ActionCard
        icon="school"
        iconBackgroundColor="#4ade80"
        category="AX Connect"
        title="Leverage our network"
        description="Get support from a vetted tutor through our marketplace"
        onPress={() => {
          console.log("Navigate to College Research");
        }}
      />
      <ActionCard
        icon="school"
        iconBackgroundColor="#4ade80"
        category="Recommendation Letters"
        title="Leverage our network"
        description="Create a brag sheet and get world-class recommendation letters"
        onPress={() => {
          console.log("Navigate to College Research");
        }}
      />
    </>
  );
}
