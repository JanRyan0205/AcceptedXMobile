import { View, Text } from "react-native";
import { DUMMY_COLLEGES } from "@/constants/dummyData";
import CollegeCard from "./CollegeCard";

export default function CollegeList() {
  return (
    <View className="px-4 mt-6">
      <Text className="text-lg font-semibold text-slate-900 mb-3">
        Popular Colleges
      </Text>

      {DUMMY_COLLEGES.map((college) => (
        <CollegeCard key={college.id} college={college} />
      ))}
    </View>
  );
}
