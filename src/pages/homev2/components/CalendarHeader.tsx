import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import Svg, { Path, Defs, LinearGradient as SvgLinearGradient, Stop } from "react-native-svg";
import { useAuth } from "@/contexts/AuthProvider";
import { useScoreV2 } from "@/hooks/useFormQueries";

export default function CalendarHeader() {
  const router = useRouter();
  const { user } = useAuth();
  const { data: scoreData } = useScoreV2(user?.userId || user?.id);

  const totalScore = scoreData?.total_score ? Math.round(scoreData.total_score) : null;

  return (
    <View className="overflow-hidden rounded-2xl">

      {/* content */}
      <View className="px-6 pt-8 pb-3">
        {/* Logo - keep existing SVG code ... */}
        <View className="mb-3">
          <Svg width="133" height="24" viewBox="0 0 133 24" fill="none">
            {/* ... keep all existing Path elements ... */}
          </Svg>
        </View>

        {/* Greeting */}
        <View className="mb-3">
          <Text className="text-slate-600 text-[14px] font-medium mb-1">
            Welcome back {user?.firstName || 'Name'},
          </Text>
          <Text className="text-slate-900 text-[28px] font-bold -tracking-[0.5px]">Your Dashboard</Text>
        </View>

        {/* Stats - Now with 3 cards including Score */}
        <View className="flex-row mt-4 gap-3">
          {/* AcceptedX Score Card */}
          <TouchableOpacity 
            onPress={() => router.push('/results')}
            className="flex-1 bg-gradient-to-br from-teal-500 to-teal-600 rounded-lg p-3"
          >
            <Text className="text-white text-[11px] font-semibold mb-1 opacity-90">
              AcceptedX Score
            </Text>
            <Text className="text-white text-[22px] font-bold">
              {totalScore !== null ? totalScore : '--'}
            </Text>
            <Text className="text-white text-[9px] opacity-75 mt-0.5">
              {totalScore !== null ? 'View Details →' : 'Not Generated'}
            </Text>
          </TouchableOpacity>

          {/* Today's Meetings */}
          <View className="flex-1 bg-white rounded-lg p-3 border border-slate-200">
            <Text className="text-slate-600 text-[11px] font-semibold mb-1">Today's Meetings</Text>
            <Text className="text-slate-900 text-[22px] font-bold">2</Text>
          </View>

          {/* Opportunities */}
          <View className="flex-1 bg-white rounded-lg p-3 border border-slate-200">
            <Text className="text-slate-600 text-[11px] font-semibold mb-1">Opportunities</Text>
            <Text className="text-slate-900 text-[22px] font-bold">6</Text>
          </View>
        </View>
      </View>
    </View>
  );
}