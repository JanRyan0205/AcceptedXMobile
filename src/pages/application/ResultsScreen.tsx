import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAuth } from '@/contexts/AuthProvider';
import { useScoreV2, useGenerateScoreV2 } from '@/hooks/useFormQueries';

export default function ResultsScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const userId = user?.userId || user?.id;

  const { data: scoreData, isLoading, error, refetch } = useScoreV2(userId);
  const generateScore = useGenerateScoreV2();
  const [scoreGenerationAttempted, setScoreGenerationAttempted] = useState(false);

  useEffect(() => {
    // Refetch score when screen mounts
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

  // Log generation results
  useEffect(() => {
    // Refetch when generation is successful
    if (generateScore.isSuccess) {
      refetch();
    }
  }, [generateScore.isSuccess, refetch]);

  // Show loading if either fetching or generating
  const isLoadingOrGenerating = isLoading || generateScore.isPending;

  if (isLoadingOrGenerating) {
    return (
      <SafeAreaView className="flex-1 bg-white items-center justify-center">
        <ActivityIndicator size="large" color="#14b8a6" />
        <Text className="mt-4 text-lg text-gray-700 text-center px-6">
          {generateScore.isPending
            ? 'Generating your AcceptedX Score...\n(This may take 10-30 seconds)'
            : 'Loading your score...'}
        </Text>
      </SafeAreaView>
    );
  }

  // Show error if generation or fetch failed
  if (generateScore.isError) {
    return (
      <SafeAreaView className="flex-1 bg-white items-center justify-center px-6">
        <Text className="text-xl font-bold text-red-600 mb-4">
          Error Generating Score
        </Text>
        <Text className="text-center text-gray-600 mb-6">
          {generateScore.error instanceof Error
            ? generateScore.error.message
            : 'An error occurred while generating your score. Please try again.'}
        </Text>
        <TouchableOpacity
          onPress={() => {
            setScoreGenerationAttempted(false);
            generateScore.reset();
          }}
          className="bg-teal-500 px-8 py-3 rounded-full mb-3"
        >
          <Text className="text-white font-semibold">Try Again</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => router.replace('/application-form')}
          className="bg-gray-300 px-8 py-3 rounded-full"
        >
          <Text className="text-gray-900 font-semibold">Go Back to Form</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  // Show error if fetch failed and no generation attempted
  if (error || !scoreData) {
    return (
      <SafeAreaView className="flex-1 bg-white items-center justify-center px-6">
        <Text className="text-xl font-bold text-gray-900 mb-4">
          Score Not Available
        </Text>
        <Text className="text-center text-gray-600 mb-6">
          Your score hasn't been generated yet. Please complete all form steps to generate
          your AcceptedX Score.
        </Text>
        <TouchableOpacity
          onPress={() => {
            refetch();
            setScoreGenerationAttempted(false);
          }}
          className="bg-teal-500 px-8 py-3 rounded-full mb-3"
        >
          <Text className="text-white font-semibold">Try Again</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => router.replace('/application-form')}
          className="bg-gray-300 px-8 py-3 rounded-full"
        >
          <Text className="text-gray-900 font-semibold">Go to Application Form</Text>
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

  const renderCategoryScore = (
    title: string,
    finalScore: number,
    details?: any,
    maxScore?: number
  ) => {
    const percentage = maxScore ? (finalScore / maxScore) * 100 : finalScore;

    return (
      <View className="bg-white rounded-lg p-4 mb-4 border border-gray-200">
        <View className="flex-row justify-between items-center mb-3">
          <Text className="text-base font-semibold text-gray-900">{title}</Text>
          <Text className="text-lg font-bold text-teal-600">
            {Math.round(finalScore)}
            {maxScore && (
              <Text className="text-sm text-gray-500"> / {maxScore}</Text>
            )}
          </Text>
        </View>

        {/* Progress bar */}
        <View className="h-3 bg-gray-200 rounded-full overflow-hidden mb-2">
          <View
            className="h-full bg-teal-500 rounded-full"
            style={{ width: `${Math.min(percentage, 100)}%` }}
          />
        </View>

        {/* Details */}
        {details && Object.keys(details).length > 0 && (
          <View className="mt-2 pt-2 border-t border-gray-100">
            {Object.entries(details).map(([key, value]: [string, any]) => {
              if (value !== undefined && value !== null && key !== 'final_score') {
                const label = key
                  .replace(/_/g, ' ')
                  .replace(/\b\w/g, (l) => l.toUpperCase());
                return (
                  <View key={key} className="flex-row justify-between py-1">
                    <Text className="text-sm text-gray-600">{label}</Text>
                    <Text className="text-sm font-medium text-gray-900">
                      {typeof value === 'number' ? Math.round(value) : value}
                    </Text>
                  </View>
                );
              }
              return null;
            })}
          </View>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50" edges={['top']}>
      {/* Header */}
      <View className="bg-white px-6 py-4 border-b border-gray-200">
        <TouchableOpacity
          onPress={() => router.back()}
          className="mb-4"
        >
          <Text className="text-teal-600 font-semibold">← Back</Text>
        </TouchableOpacity>

        <Text className="text-2xl font-bold text-gray-900">
          Your AcceptedX Score
        </Text>
      </View>

      <ScrollView className="flex-1" contentContainerStyle={{ padding: 24 }}>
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
            You're performing exceptionally well in academics
          </Text>
        </View>

        {/* Score Breakdown */}
        <Text className="text-xl font-bold text-gray-900 mb-4">
          Score Breakdown
        </Text>

        {/* Academics */}
        {renderCategoryScore(
          'Academics',
          score.academics?.final_score || 0,
          {
            'GPA Score': score.academics?.gpa_score,
            'Courses Score': score.academics?.courses_score,
            'Test Score': score.academics?.test_score,
            SAT: score.academics?.sat,
            ACT: score.academics?.act,
            PSAT: score.academics?.psat,
          },
          50
        )}

        {/* Extracurriculars */}
        {renderCategoryScore(
          'Extracurriculars',
          score.extracurriculars?.final_score || 0,
          {
            'Club Score': score.extracurriculars?.club_score,
            'Competition Score': score.extracurriculars?.competition_score,
          }
        )}

        {/* Community Service */}
        {renderCategoryScore(
          'Community Service',
          score.community_service?.final_score || 0,
          {
            Hours: score.community_service?.hours,
            Recognition: score.community_service?.recognition,
          }
        )}

        {/* Projects & Research */}
        {renderCategoryScore(
          'Projects & Research',
          score.passion_project_research?.final_score || 0
        )}

        {/* Research */}
        {score.research && score.research.final_score > 0 && (
          renderCategoryScore('Research', score.research.final_score || 0)
        )}

        {/* Internships */}
        {renderCategoryScore(
          'Internships & Shadowing',
          score.internship_shadowing?.final_score || 0
        )}

        {/* Social Validation */}
        {score.social_score && score.social_score.final_score > 0 && (
          renderCategoryScore(
            'Social Validation',
            score.social_score.final_score || 0,
            {
              'Competition Award': score.social_score?.competition_award,
              'Online Presence': score.social_score?.online_presence,
              'Media Recognition': score.social_score?.media_public_recognition,
            }
          )
        )}

        {/* AI Analysis (if available) */}
        {score.ax_score_relevancy?.relevancy && (
          <View className="bg-blue-50 rounded-lg p-4 mb-4 border border-blue-200">
            <Text className="text-base font-semibold text-blue-900 mb-2">
              AI Analysis
            </Text>
            <Text className="text-sm text-blue-800">
              {score.ax_score_relevancy.relevancy.long}
            </Text>
            {score.ax_score_relevancy.relevancy.score && (
              <Text className="text-sm font-semibold text-blue-900 mt-2">
                Relevancy Score: {score.ax_score_relevancy.relevancy.score}
              </Text>
            )}
          </View>
        )}

        {/* Next Steps */}
        <View className="bg-white rounded-lg p-6 mb-6 border border-gray-200">
          <Text className="text-lg font-bold text-gray-900 mb-3">
            What's Next?
          </Text>
          <Text className="text-sm text-gray-700 mb-4">
            Your AcceptedX Score provides insight into your college readiness. Use this
            information to:
          </Text>
          <View className="space-y-2">
            <Text className="text-sm text-gray-700">
              • Identify areas for improvement
            </Text>
            <Text className="text-sm text-gray-700">
              • Set goals for the upcoming year
            </Text>
            <Text className="text-sm text-gray-700">
              • Explore college matches based on your profile
            </Text>
            <Text className="text-sm text-gray-700">
              • Connect with advisors for personalized guidance
            </Text>
          </View>
        </View>

        {/* Actions */}
        <View className="flex-row gap-3 mb-8">
          <TouchableOpacity
            onPress={() => router.push('/(tabs)/home')}
            className="flex-1 bg-teal-500 py-4 rounded-lg"
          >
            <Text className="text-white font-semibold text-center">Go to Dashboard</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => router.push('/application-form')}
            className="flex-1 bg-white border-2 border-teal-500 py-4 rounded-lg"
          >
            <Text className="text-teal-600 font-semibold text-center">Update Form</Text>
          </TouchableOpacity>
        </View>

        {/* Metadata */}
        <View className="bg-gray-100 rounded-lg p-4">
          <Text className="text-xs text-gray-500">
            Score generated on: {new Date(score.createdAt).toLocaleDateString()}
          </Text>
          {score.ai_provider && (
            <Text className="text-xs text-gray-500 mt-1">
              AI Provider: {score.ai_provider}
            </Text>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
