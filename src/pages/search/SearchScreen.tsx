import { useState } from "react";
import { ScrollView, View, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Import components from this feature
import SearchBar from "./components/SearchBar";
import TrendingSearches from "./components/TrendingSearches";
import CollegeList from "./components/CollegeList";

export default function SearchScreen() {
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <SafeAreaView className="flex-1 bg-slate-50" edges={['left', 'right', 'top']}>
      {/* Header */}
      <View className="bg-white border-b border-slate-200 px-6 py-4">
        <Text className="text-2xl font-bold text-slate-900">Search</Text>
      </View>

      <ScrollView className="flex-1">
        {/* <SearchBar value={searchQuery} onChangeText={setSearchQuery} />
        <TrendingSearches />
        <CollegeList />
        <View className="h-6" /> */}

        
      </ScrollView>
    </SafeAreaView>
  );
}
