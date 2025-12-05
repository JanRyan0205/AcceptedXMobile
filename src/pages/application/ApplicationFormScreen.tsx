import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAuth } from '@/contexts/AuthProvider';
import { useGenerateScoreV2 } from '@/hooks/useFormQueries';
import { storageService } from '@/services/AsyncStorageService';
import type { StepRef } from './types/score.types';

// Import step components
import PersonalBackgroundStep from './components/steps/PersonalBackgroundStep';
import AcademicStep from './components/steps/AcademicStep';
import ExtracurricularStep from './components/steps/ExtracurricularStep';
import ProjectStep from './components/steps/ProjectStep';
import SocialValidationStep from './components/steps/SocialValidationStep';

const STEP_TITLES = [
  'Personal Background',
  'Academic Achievement',
  'Extracurriculars',
  'Projects and Research',
  'Social Validation',
];

// Storage keys for progress persistence
const STORAGE_KEYS = {
  CURRENT_STEP: '@form_current_step',
  COMPLETED_STEPS: '@form_completed_steps',
};

type AutoSaveStatus = 'saving' | 'saved' | 'idle' | 'waiting';

export default function ApplicationFormScreen() {
  const router = useRouter();
  const { user, refetchUserData } = useAuth();
  const generateScore = useGenerateScoreV2();

  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isFinalizing, setIsFinalizing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());
  const [autoSaveStatus, setAutoSaveStatus] = useState<AutoSaveStatus>('saved');
  const [selectedGrade, setSelectedGrade] = useState('');

  // Refs for each step
  const stepRefs: Record<number, React.MutableRefObject<StepRef | undefined>> = {
    1: useRef<StepRef>(undefined),
    2: useRef<StepRef>(undefined),
    3: useRef<StepRef>(undefined),
    4: useRef<StepRef>(undefined),
    5: useRef<StepRef>(undefined),
  };

  // Load saved progress on mount
  useEffect(() => {
    const loadProgress = async () => {
      try {
        const savedStep = await storageService.get(STORAGE_KEYS.CURRENT_STEP);
        const savedCompleted = await storageService.get(STORAGE_KEYS.COMPLETED_STEPS);

        if (savedStep) {
          setCurrentStep(parseInt(savedStep, 10));
        }

        if (savedCompleted) {
          try {
            const completedArray = JSON.parse(savedCompleted);
            setCompletedSteps(new Set(completedArray));
          } catch {
            // Invalid JSON, ignore
          }
        }
      } catch (error) {
        console.error('Error loading progress:', error);
      }
    };

    loadProgress();
  }, []);

  // Save current step to storage whenever it changes
  useEffect(() => {
    storageService.set(STORAGE_KEYS.CURRENT_STEP, currentStep.toString());
  }, [currentStep]);

  // Save completed steps to storage whenever they change
  useEffect(() => {
    storageService.set(
      STORAGE_KEYS.COMPLETED_STEPS,
      JSON.stringify(Array.from(completedSteps))
    );
  }, [completedSteps]);

  // Callback for child components to update auto-save status
  const handleSavingStatusChange = useCallback((status: AutoSaveStatus) => {
    setAutoSaveStatus(status);
  }, []);

  // Callback for updating selected grade from PersonalBackgroundStep
  const handleGradeChange = useCallback((grade: string) => {
    setSelectedGrade(grade);
  }, []);

  // Handle next step
  const handleNextStep = async () => {
    const currentRef = stepRefs[currentStep];

    if (currentRef?.current?.validateAndSubmit) {
      setIsSubmitting(true);
      try {
        const result = await currentRef.current.validateAndSubmit();
        if (result !== true) {
          setErrorMessage(result as string);
          Alert.alert('Validation Error', result as string);
          return;
        } else {
          setErrorMessage('');
        }
      } catch (error: any) {
        console.error('Validation error:', error);
        setErrorMessage(error.message || 'An error occurred');
        Alert.alert('Error', error.message || 'An error occurred');
        return;
      } finally {
        setIsSubmitting(false);
      }
    }

    try {
      // Mark current step as completed
      setCompletedSteps((prev) => new Set(prev).add(currentStep));

      // If we're on step 5, generate score and navigate
      if (currentStep === 5) {
        if (!user?.userId && !user?.id) {
          Alert.alert('Error', 'User authentication is missing. Please log in again.');
          return;
        }

        setIsFinalizing(true);
        generateScore.mutate(user?.userId || user?.id, {
          onSuccess: async (data) => {
            // Refetch user data
            await refetchUserData();

            // Navigate to results screen
            router.replace('/results');
          },
          onError: (error: any) => {
            setIsFinalizing(false);
            const backendMessage =
              error?.response?.data?.message || error?.message || '';

            Alert.alert(
              'Submission Error',
              backendMessage || 'Error calculating your profile score. Please try again.'
            );
          },
        });
        return;
      }

      // Advance to next step
      setCurrentStep((prev) => Math.min(prev + 1, 5));
    } catch (error: any) {
      console.error('Step navigation error:', error);
      Alert.alert('Navigation Error', 'Failed to move to next step. Please try again.');
    }
  };

  // Handle previous step
  const handlePreviousStep = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
    setErrorMessage('');
  };

  // Render current step
  const renderStep = () => {
    const commonProps = {
      onNext: handleNextStep,
      onPrevious: handlePreviousStep,
      clearErrorMessage: () => setErrorMessage(''),
      errorMessage: errorMessage,
      setErrorMessage: setErrorMessage,
      isSubmitting: isSubmitting,
      onSavingStatusChange: handleSavingStatusChange,
      selectedGrade: selectedGrade,
    };

    switch (currentStep) {
      case 1:
        return (
          <PersonalBackgroundStep
            ref={stepRefs[1]}
            {...commonProps}
            onGradeChange={handleGradeChange}
          />
        );
      case 2:
        return <AcademicStep ref={stepRefs[2]} {...commonProps} />;
      case 3:
        return <ExtracurricularStep ref={stepRefs[3]} {...commonProps} />;
      case 4:
        return <ProjectStep ref={stepRefs[4]} {...commonProps} />;
      case 5:
        return <SocialValidationStep ref={stepRefs[5]} {...commonProps} />;
      default:
        return null;
    }
  };

  // Show loading state when finalizing
  if (isFinalizing || generateScore.isPending) {
    return (
      <SafeAreaView className="flex-1 bg-white items-center justify-center">
        <ActivityIndicator size="large" color="#14b8a6" />
        <Text className="mt-4 text-lg text-gray-700">
          Generating your score...
        </Text>
        <Text className="mt-2 text-sm text-gray-500 text-center px-8">
          This may take a few moments. Please don't close the app.
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top']}>
      {/* Progress Bar - Full Width Edge to Edge */}
      <View className="py-4 px-6">
        <View className="flex-row items-center">
          {[1, 2, 3, 4, 5].map((step, index) => (
            <View key={step} className="flex-row items-center" style={{ flex: index < 4 ? 1 : 0 }}>
              {/* Step dot with white inner circle */}
              <View
                className={`w-6 h-6 rounded-full items-center justify-center ${
                  step <= currentStep ? 'bg-teal-500' : 'bg-gray-300'
                }`}
              >
                <View className="w-2 h-2 rounded-full bg-white" />
              </View>
              {/* Line between dots */}
              {index < 4 && (
                <View
                  className={`flex-1 h-1 mx-1 ${
                    step < currentStep ? 'bg-teal-500' : 'bg-gray-300'
                  }`}
                />
              )}
            </View>
          ))}
        </View>
      </View>

      {/* Header */}
      <View className="px-6 py-4 border-b border-gray-200">
        <View className="flex-row justify-between items-center">
          <Text className="text-sm text-gray-600">Step {currentStep} of 5</Text>

          {/* Auto-save status indicator */}
          {autoSaveStatus === 'saving' && (
            <View className="flex-row items-center">
              <ActivityIndicator size="small" color="#14b8a6" />
              <Text className="text-sm text-teal-600 ml-2">Saving...</Text>
            </View>
          )}
          {autoSaveStatus === 'waiting' && (
            <View className="flex-row items-center">
              <ActivityIndicator size="small" color="#9ca3af" />
              <Text className="text-sm text-gray-500 ml-2">Waiting...</Text>
            </View>
          )}
          {autoSaveStatus === 'saved' && (
            <View className="flex-row items-center">
              <View className="w-3 h-3 bg-green-500 rounded-full" />
              <Text className="text-sm text-green-600 ml-2">Saved</Text>
            </View>
          )}
        </View>
        <Text
          className="text-3xl text-gray-900 mt-1 tracking-tight"
          style={{ fontFamily: 'Tiempos Headline', fontWeight: '600' }}
        >
          {STEP_TITLES[currentStep - 1]}
        </Text>
      </View>

      {/* Error message */}
      {errorMessage && (
        <View className="mx-6 mt-4 p-4 bg-red-50 rounded-lg border border-red-200">
          <Text className="text-red-800 text-sm">{errorMessage}</Text>
        </View>
      )}

      {/* Step content */}
      <ScrollView className="flex-1" contentContainerStyle={{ padding: 24 }}>
        {renderStep()}
      </ScrollView>

      {/* Navigation buttons */}
      <View className="px-6 py-4 border-t border-gray-300 flex-row justify-between">
        {currentStep > 1 ? (
          <TouchableOpacity
            onPress={handlePreviousStep}
            disabled={isSubmitting}
            className="px-6 py-3 rounded-lg border border-gray-300"
          >
            <Text className="text-gray-700 font-semibold">Back</Text>
          </TouchableOpacity>
        ) : (
          <View />
        )}

        <TouchableOpacity
          onPress={handleNextStep}
          disabled={isSubmitting}
          style={{
            paddingHorizontal: 32,
            paddingVertical: 12,
            borderRadius:10.5,
            backgroundColor: isSubmitting ? '#d4674d' : '#dc6f4e',
          }}
        >
          {isSubmitting ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Text className="text-white font-semibold">
              {currentStep === 5 ? 'Submit' : 'Next'}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
