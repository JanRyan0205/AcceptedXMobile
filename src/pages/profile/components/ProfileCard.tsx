import { View, Text } from "react-native";
import { DUMMY_USER } from "@/constants/dummyData";

export default function ProfileCard() {
  return (
    <View className="bg-white mx-4 mt-4 p-6 rounded-2xl border border-slate-200">
      <View className="items-center">
        <View className="w-24 h-24 rounded-full bg-slate-300 mb-4" />
        <Text className="text-xl font-bold text-slate-900">
          {DUMMY_USER.name}
        </Text>
        <Text className="text-slate-500 mt-1">{DUMMY_USER.email}</Text>
        <View className="mt-4 bg-slate-100 px-4 py-2 rounded-full">
          <Text className="text-slate-700 text-sm">
            {DUMMY_USER.school} • Class of {DUMMY_USER.gradYear}
          </Text>
        </View>
      </View>

      {/* Academic Stats */}
      <View className="flex-row mt-6 border-t border-slate-200 pt-4 justify-around">
        <View className="items-center">
          <Text className="text-slate-500 text-xs">GPA</Text>
          <Text className="text-lg font-bold text-slate-900 mt-1">
            {DUMMY_USER.gpa}
          </Text>
        </View>
        <View className="w-px h-10 bg-slate-200" />
        <View className="items-center">
          <Text className="text-slate-500 text-xs">SAT Score</Text>
          <Text className="text-lg font-bold text-slate-900 mt-1">
            {DUMMY_USER.sat}
          </Text>
        </View>
        <View className="w-px h-10 bg-slate-200" />
        <View className="items-center">
          <Text className="text-slate-500 text-xs">Applications</Text>
          <Text className="text-lg font-bold text-slate-900 mt-1">8</Text>
        </View>
      </View>
    </View>
  );
}
