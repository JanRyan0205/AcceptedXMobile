import React, { useEffect, useState } from "react";
import { View, ScrollView, Text, ActivityIndicator, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "@/contexts/AuthProvider";
import { useScoreV2, useGenerateScoreV2 } from "@/hooks/useFormQueries";

// Import components
import HomeHeader from "./components/HomeHeader";

export default function HomeScreen() {
  const { user } = useAuth();
  const userId = user?.userId || user?.id;

  const { data: scoreData, isLoading, error, refetch } = useScoreV2(userId);
  const generateScore = useGenerateScoreV2();
  const [scoreGenerationAttempted, setScoreGenerationAttempted] = useState(false);

  useEffect(() => {
    if (userId) {
      refetch();
    }
  }, [userId, refetch]);

  // Auto-generate score if it doesn't exist
  useEffect(() => {
    if (userId && !scoreData && !scoreGenerationAttempted && !generateScore.isPending) {
      setScoreGenerationAttempted(true);
      generateScore.mutate(userId);
    }
  }, [userId, scoreData, scoreGenerationAttempted, generateScore]);

  const isLoadingOrGenerating = isLoading || generateScore.isPending;

  if (isLoadingOrGenerating) {
    return (
      <SafeAreaView className="flex-1 bg-white items-center justify-center">
        <ActivityIndicator size="large" color="#14b8a6" />
        <Text className="mt-4 text-lg text-gray-700">Loading your score...</Text>
      </SafeAreaView>
    );
  }

  if (!scoreData) {
    return (
      <SafeAreaView className="flex-1 bg-white items-center justify-center px-6">
        <Text className="text-xl font-bold text-gray-900 mb-4">
          Score Not Available
        </Text>
        <Text className="text-center text-gray-600 mb-6">
          Complete the application form to generate your AcceptedX Score
        </Text>
        <TouchableOpacity
          onPress={() => {
            refetch();
            setScoreGenerationAttempted(false);
          }}
          className="bg-teal-500 px-8 py-3 rounded-full"
        >
          <Text className="text-white font-semibold">Try Again</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  // Unwrap the data property from API response
  const score = scoreData?.data || scoreData;
  // Display score is calculated as total_score × 8.5
  const displayScore = (score?.total_score || 0) * 8.5;
  const totalScore = Math.round(displayScore);

  // Determine score category
  const getScoreCategory = (score: number) => {
    if (score >= 85) return { text: 'Exceptional', color: 'text-green-600', bg: 'bg-green-100' };
    if (score >= 70) return { text: 'Strong', color: 'text-blue-600', bg: 'bg-blue-100' };
    if (score >= 55) return { text: 'Good', color: 'text-yellow-600', bg: 'bg-yellow-100' };
    return { text: 'Developing', color: 'text-orange-600', bg: 'bg-orange-100' };
  };

  const category = getScoreCategory(totalScore);

  return (
    <SafeAreaView className="flex-1 bg-gray-50" edges={['left', 'right', 'top']}>
      <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 24 }}>
        {/* Header */}
        <View className="bg-white px-6 py-4 border-b border-gray-200">
          <Text className="text-gray-600 text-sm mb-2">Welcome back {user?.firstName || 'Beta'},</Text>
          <Text className="text-2xl font-bold text-gray-900">Your AcceptedX Score</Text>
        </View>

        <View style={{ paddingHorizontal: 24, paddingVertical: 24 }}>
          {/* Circular Gauge Score Card */}
          <View className="bg-white rounded-3xl p-8 mb-8 items-center shadow-md border border-gray-200">
            {/* Circular Gauge Background */}
            <View
              className="relative items-center justify-center mb-6"
              style={{
                width: 220,
                height: 220,
                borderRadius: 110,
                backgroundColor: '#f0f9ff',
                borderWidth: 8,
                borderColor: '#14b8a6',
              }}
            >
              {/* Inner Circle */}
              <View
                className="items-center justify-center"
                style={{
                  width: 200,
                  height: 200,
                  borderRadius: 100,
                  backgroundColor: '#ffffff',
                }}
              >
                {/* Score Number */}
                <Text
                  className="font-bold text-gray-900"
                  style={{ fontSize: 64 }}
                >
                  {totalScore}
                </Text>
                <Text className="text-xs text-gray-500 mt-1">out of 850</Text>
              </View>
            </View>

            {/* Category Badge */}
            <View className={`${category.bg} px-8 py-3 rounded-full mb-2`}>
              <Text className={`${category.color} font-bold text-lg`}>
                {category.text} ✨
              </Text>
            </View>

            <Text className="text-sm text-gray-600 text-center mt-2">
              You're performing {category.text.toLowerCase()} overall
            </Text>
          </View>

          {/* Quick Stats */}
          <View className="bg-white rounded-xl p-4 mb-4 border border-gray-200">
            <Text className="text-lg font-bold text-gray-900 mb-4">Key Metrics</Text>

            <View className="space-y-3">
              <View className="flex-row justify-between items-center">
                <Text className="text-gray-700 font-medium">Academics</Text>
                <Text className="text-teal-600 font-bold">
                  {Math.round(score?.academics?.final_score || 0)} / 66
                </Text>
              </View>

              <View className="flex-row justify-between items-center">
                <Text className="text-gray-700 font-medium">Extracurriculars</Text>
                <Text className="text-teal-600 font-bold">
                  {Math.round(score?.extracurriculars?.final_score || 0)} / 5
                </Text>
              </View>

              <View className="flex-row justify-between items-center">
                <Text className="text-gray-700 font-medium">Community Service</Text>
                <Text className="text-teal-600 font-bold">
                  {Math.round(score?.community_service?.final_score || 0)} / 5
                </Text>
              </View>

              <View className="flex-row justify-between items-center">
                <Text className="text-gray-700 font-medium">Social Validation</Text>
                <Text className="text-teal-600 font-bold">
                  {Math.round(score?.social_score?.final_score || 0)} / 5
                </Text>
              </View>
            </View>
          </View>

          {/* Tips Section */}
          <View className="bg-gradient-to-r from-teal-50 to-cyan-50 rounded-xl p-4 border border-teal-200">
            <Text className="text-lg font-bold text-gray-900 mb-2">💡 How to Improve</Text>
            <Text className="text-sm text-gray-700">
              Focus on strengthening areas with lower scores. Add more extracurriculars, community service, or projects related to your major.
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
