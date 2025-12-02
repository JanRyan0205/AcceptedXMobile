import { View, Text, Pressable } from "react-native";

interface College {
  id: number;
  name: string;
  location: string;
  acceptanceRate: string;
  avgSAT: string;
}

interface CollegeCardProps {
  college: College;
}

export default function CollegeCard({ college }: CollegeCardProps) {
  return (
    <Pressable className="bg-white p-4 rounded-xl mb-3 border border-slate-200">
      <View className="flex-row items-start">
        <View className="w-12 h-12 rounded-lg bg-slate-300 mr-3" />
        <View className="flex-1">
          <Text className="font-semibold text-slate-900 text-base">
            {college.name}
          </Text>
          <Text className="text-slate-500 text-sm mt-1">
            📍 {college.location}
          </Text>
          <View className="flex-row mt-2 gap-4">
            <View>
              <Text className="text-xs text-slate-500">Acceptance Rate</Text>
              <Text className="text-sm font-semibold text-slate-900">
                {college.acceptanceRate}
              </Text>
            </View>
            <View>
              <Text className="text-xs text-slate-500">Avg SAT</Text>
              <Text className="text-sm font-semibold text-slate-900">
                {college.avgSAT}
              </Text>
            </View>
          </View>
        </View>
      </View>
    </Pressable>
  );
}
