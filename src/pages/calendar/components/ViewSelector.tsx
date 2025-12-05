import { View, Text, TouchableOpacity } from "react-native";

interface ViewSelectorProps {
  selectedView: "Day" | "Week" | "Month" | "Requests" | "History";
  onSelectView: (view: "Day" | "Week" | "Month" | "Requests" | "History") => void;
}

export default function ViewSelector({ selectedView, onSelectView }: ViewSelectorProps) {
  const views: ("Day" | "Week" | "Month" | "Requests" | "History")[] = [
    "Day",
    "Week",
    "Month",
    "Requests",
    "History",
  ];

  return (
    <View className="px-6 py-4 bg-white">
      <View className="flex-row items-center justify-around">
        {views.map((view) => (
          <TouchableOpacity
            key={view}
            onPress={() => onSelectView(view)}
            className="flex-1 items-center"
          >
            <Text
              className={`text-base font-medium pb-2 ${
                selectedView === view
                  ? "text-indigo-600 border-b-2 border-indigo-600"
                  : "text-slate-500"
              }`}
            >
              {view}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}
