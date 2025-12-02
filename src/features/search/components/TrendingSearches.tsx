import { View, Text, Pressable } from "react-native";

const TRENDING_SEARCHES = [
  "Computer Science programs",
  "Full-ride scholarships",
  "Essay tips",
  "Liberal arts colleges",
  "Engineering schools",
];

export default function TrendingSearches() {
  return (
    <View className="px-4 mt-6">
      <Text className="text-lg font-semibold text-slate-900 mb-3">
        Trending Searches
      </Text>
      <View className="flex-row flex-wrap gap-2">
        {TRENDING_SEARCHES.map((term, index) => (
          <Pressable
            key={index}
            className="bg-white border border-slate-200 rounded-full px-4 py-2"
          >
            <Text className="text-slate-700 text-sm">{term}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
