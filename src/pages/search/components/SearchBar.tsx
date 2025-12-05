import { View, Text, TextInput } from "react-native";

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
}

export default function SearchBar({ value, onChangeText }: SearchBarProps) {
  return (
    <View className="px-4 pt-4">
      <View className="flex-row items-center bg-white rounded-xl border border-slate-200 px-4 h-12">
        <Text className="text-slate-400 mr-2">🔍</Text>
        <TextInput
          className="flex-1"
          placeholder="Search colleges, programs, articles..."
          placeholderTextColor="#94a3b8"
          value={value}
          onChangeText={onChangeText}
        />
      </View>
    </View>
  );
}
