/**
 * AcademicStep - Enhanced version matching AcceptedX website
 * Handles GPA, test scores, and advanced courses with auto-save
 */

import React, { useState, forwardRef, useImperativeHandle, useEffect, useCallback, useMemo } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, ScrollView, ActivityIndicator } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { Slider } from '@miblanchard/react-native-slider';
import { useAuth } from '@/contexts/AuthProvider';
import { useAutoSave } from '@/hooks/useAutoSave';
import { useAcademics, useCreateAcademics, useUpdateAcademics, useStudentResponse } from '@/hooks/useFormQueries';
import type { StepRef } from '../../types/score.types';
import type { AcademicData } from '@/services/formApi';

interface AcademicStepProps {
  onNext?: () => void;
  onPrevious?: () => void;
  clearErrorMessage?: () => void;
  errorMessage?: string;
  setErrorMessage?: (message: string) => void;
  isSubmitting?: boolean;
  onSavingStatusChange?: (status: 'saving' | 'saved' | 'idle' | 'waiting') => void;
  selectedGrade?: string;
}

const AcademicStep = forwardRef<StepRef, AcademicStepProps>(
  ({ clearErrorMessage, onSavingStatusChange, selectedGrade }, ref) => {
    const { user } = useAuth();
    const createAcademics = useCreateAcademics();
    const updateAcademics = useUpdateAcademics();
    const { data: academicData, isLoading: isLoadingAcademic } = useAcademics(user?.userId || user?.id);
    const { data: studentResponseData } = useStudentResponse(user?.userId || user?.id);

    // Determine if middle school based on grade
    const isMiddleSchool = useMemo(() => {
      try {
        const grade = selectedGrade || (studentResponseData as any)?.personalbackgrounds?.grade || '';
        return ['6th Grade', '7th Grade', '8th Grade'].includes(grade);
      } catch (e) {
        console.error('Error determining grade level:', e);
        return false;
      }
    }, [selectedGrade, studentResponseData]);

    const [formData, setFormData] = useState<AcademicData>({
      gpa_weighted: '',
      gpa_unweighted: '',
      gpa_weighted_out_of: '4',
      gpa_type: [],
      ap_classes: [],
      ap_classes_score: [],
      honor_classes: [],
      honor_classes_score: [],
      ib_classes: [],
      ib_classes_score: [],
      score_type: [],
      psat_score: '',
      sat_score: '',
      act_score: '',
      math_grade: '0',
      english_grade: '0',
      science_grade: '0',
      history_grade: '0',
      typical_grade_subject: 'Math',
      summer_programs: [],
    });

    const [hasLoadedData, setHasLoadedData] = useState(false);
    const [existingId, setExistingId] = useState<string | null>(null);
    useEffect(() => {
      console.log('🔍 AcademicStep - Debug Info:');
      console.log('  - User ID:', user?.userId);
      console.log('  - User object:', user);
      console.log('  - isLoadingAcademic:', isLoadingAcademic);
      console.log('  - hasLoadedData:', hasLoadedData);
      console.log('  - academicData:', academicData);
      console.log('  - shouldShowLoading:', isLoadingAcademic && !hasLoadedData);
      console.log('  - selectedGrade:', selectedGrade);
      console.log('  - studentResponseData:', studentResponseData);
    }, [user, isLoadingAcademic, hasLoadedData, academicData, selectedGrade, studentResponseData]);
    // Load existing data
    useEffect(() => {
      if (academicData?.data && !hasLoadedData) {
        const data = academicData.data;
        setFormData({
          gpa_weighted: data.gpa_weighted || '',
          gpa_unweighted: data.gpa_unweighted || '',
          gpa_weighted_out_of: data.gpa_weighted_out_of || '4',
          gpa_type: data.gpa_type || [],
          ap_classes: Array.isArray(data.ap_classes) ? data.ap_classes : [],
          ap_classes_score: Array.isArray(data.ap_classes_score) ? data.ap_classes_score : [],
          honor_classes: Array.isArray(data.honor_classes) ? data.honor_classes : [],
          honor_classes_score: Array.isArray(data.honor_classes_score) ? data.honor_classes_score : [],
          ib_classes: Array.isArray(data.ib_classes) ? data.ib_classes : [],
          ib_classes_score: Array.isArray(data.ib_classes_score) ? data.ib_classes_score : [],
          score_type: data.score_type || [],
          psat_score: data.psat_score?.toString() || '',
          sat_score: data.sat_score?.toString() || '',
          act_score: data.act_score?.toString() || '',
          math_grade: data.math_grade?.toString() || '',
          english_grade: data.english_grade?.toString() || '',
          science_grade: data.science_grade?.toString() || '',
          history_grade: data.history_grade?.toString() || '',
          typical_grade_subject: data.typical_grade_subject || 'Math',
          summer_programs: data.summer_programs || [],
        });
        setExistingId(data._id || data.id || null);
        setHasLoadedData(true);
      }
    }, [academicData, hasLoadedData]);

    // Auto-save function
    const autoSave = useCallback(async (data: AcademicData) => {
      // Don't auto-save if critical fields are missing
      if (!data.gpa_weighted) {
        console.log('Skipping auto-save: GPA is required');
        return;
      }

      try {
        const payload = {
          ...data,
          user_id: user?.userId || user?.id,
        };

        if (existingId) {
          await updateAcademics.mutateAsync({ id: existingId, data: payload });
        } else {
          const result: any = await createAcademics.mutateAsync(payload);
          if (result?._id || result?.id) {
            setExistingId(result._id || result.id);
          }
        }
      } catch (error: any) {
        console.error('Auto-save error:', error);
        console.error('Error response:', error?.response?.data);
      }
    }, [user?.userId, existingId, createAcademics, updateAcademics]);

    // Auto-save hook
    const { isAutoSaving, hasUnsavedChanges } = useAutoSave({
      data: formData,
      saveFunction: autoSave,
      delay: 3000,
      enabled: !isLoadingAcademic && hasLoadedData,
      warmupMs: 2000,
    });

    // Notify parent of saving status
    useEffect(() => {
      const status = isAutoSaving
        ? 'saving'
        : hasUnsavedChanges
          ? 'waiting'
          : 'saved';
      onSavingStatusChange?.(status);
    }, [isAutoSaving, hasUnsavedChanges, onSavingStatusChange]);

    // Validate and submit
    const validateAndSubmit = async (): Promise<boolean | string> => {
      clearErrorMessage?.();

      if (isMiddleSchool) {
        // Middle school validation: check all subject grades
        const subjects = ['math_grade', 'english_grade', 'science_grade', 'history_grade'];
        const missingSubjects = subjects.filter((subject) => {
          const grade = formData[subject as keyof AcademicData];
          return !grade || grade === '' || grade === '0';
        });

        if (missingSubjects.length > 0) {
          return 'Please enter all subject grades (Math, English, Science, History).';
        }
      } else {
        // High school validation: GPA required
        if (!formData.gpa_weighted) {
          return 'Please enter your GPA.';
        }
      }

      try {
        const payload = {
          ...formData,
          user_id: user?.userId || user?.id,
        };

        if (existingId) {
          await updateAcademics.mutateAsync({ id: existingId, data: payload });
        } else {
          const result: any = await createAcademics.mutateAsync(payload);
          if (result?._id || result?.id) {
            setExistingId(result._id || result.id);
          }
        }

        return true;
      } catch (error: any) {
        console.error('Save error:', error);
        console.error('Error response:', error?.response?.data);

        const errorMsg = error?.response?.data?.message
          || error?.message
          || 'Failed to save data. Please check your connection and try again.';

        Alert.alert('Validation Error', errorMsg);
        return errorMsg;
      }
    };

    useImperativeHandle(ref, () => ({
      validateAndSubmit,
    }));

    // Show loading state while data is being fetched
    const shouldShowLoading = isLoadingAcademic && !hasLoadedData;

    if (shouldShowLoading || (!user?.userId && !user?.id)) {
      return (
        <View className="items-center justify-center py-12">
          <ActivityIndicator size="large" color="#14b8a6" />
          <Text className="mt-4 text-gray-600">Loading your academic data...</Text>
        </View>
      );
    }

    return (
      <ScrollView>
        <Text className="text-md font-semibold text-gray-900">
          What are your typical grades in the following subjects?
        </Text>

        {isMiddleSchool ? (
          /* MIDDLE SCHOOL - Subject Grades */
          <View>
            <Text className="text-sm text-gray-600 mb-4">
              Select the percentage that best represents your average performance
            </Text>

            {/* Subject buttons */}
            <View className="flex-row flex-wrap gap-2 mb-6">
              {[
                { label: 'Math', key: 'math_grade' },
                { label: 'English', key: 'english_grade' },
                { label: 'Science', key: 'science_grade' },
                { label: 'History', key: 'history_grade' },
              ].map((subject) => (
                <TouchableOpacity
                  key={subject.key}
                  className="px-4 py-2 rounded"
                  style={{ backgroundColor: '#dc6f4e' }}
                >
                  <Text className="text-white font-semibold text-sm">{subject.label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Math Grade */}
            <View className="mb-6">
              <View className="flex-row justify-between items-center mb-2">
                <Text className="text-sm font-medium text-gray-900">Math score*</Text>
                <TextInput
                  value={formData.math_grade}
                  onChangeText={(value) => {
                    const num = value === '' ? '' : Math.min(Math.max(parseInt(value) || 0, 0), 100);
                    setFormData((prev) => ({ ...prev, math_grade: num.toString() }));
                  }}
                  keyboardType="numeric"
                  maxLength={3}
                  className="border border-gray-300 rounded px-3 py-1 text-gray-900 font-semibold text-center w-12"
                />
              </View>
              <Slider
                value={Number(formData.math_grade) || 0}
                onValueChange={(value) =>
                  setFormData((prev) => ({ ...prev, math_grade: Math.round(value[0]).toString() }))
                }
                minimumValue={0}
                maximumValue={100}
                step={1}
                minimumTrackTintColor="#3b82f6"
                maximumTrackTintColor="#d1d5db"
                thumbTintColor="#3b82f6"
              />
              <View className="flex-row justify-between mt-2">
                <Text className="text-xs text-gray-500">0%</Text>
                <Text className="text-xs text-gray-500">100%</Text>
              </View>
            </View>

            {/* English Grade */}
            <View className="mb-6">
              <View className="flex-row justify-between items-center mb-2">
                <Text className="text-sm font-medium text-gray-900">English score*</Text>
                <TextInput
                  value={formData.english_grade}
                  onChangeText={(value) => {
                    const num = value === '' ? '' : Math.min(Math.max(parseInt(value) || 0, 0), 100);
                    setFormData((prev) => ({ ...prev, english_grade: num.toString() }));
                  }}
                  keyboardType="numeric"
                  maxLength={3}
                  className="border border-gray-300 rounded px-3 py-1 text-gray-900 font-semibold text-center w-12"
                />
              </View>
              <Slider
                value={Number(formData.english_grade) || 0}
                onValueChange={(value) =>
                  setFormData((prev) => ({ ...prev, english_grade: Math.round(value[0]).toString() }))
                }
                minimumValue={0}
                maximumValue={100}
                step={1}
                minimumTrackTintColor="#3b82f6"
                maximumTrackTintColor="#d1d5db"
                thumbTintColor="#3b82f6"
              />
              <View className="flex-row justify-between mt-2">
                <Text className="text-xs text-gray-500">0%</Text>
                <Text className="text-xs text-gray-500">100%</Text>
              </View>
            </View>

            {/* Science Grade */}
            <View className="mb-6">
              <View className="flex-row justify-between items-center mb-2">
                <Text className="text-sm font-medium text-gray-900">Science score*</Text>
                <TextInput
                  value={formData.science_grade}
                  onChangeText={(value) => {
                    const num = value === '' ? '' : Math.min(Math.max(parseInt(value) || 0, 0), 100);
                    setFormData((prev) => ({ ...prev, science_grade: num.toString() }));
                  }}
                  keyboardType="numeric"
                  maxLength={3}
                  className="border border-gray-300 rounded px-3 py-1 text-gray-900 font-semibold text-center w-12"
                />
              </View>
              <Slider
                value={Number(formData.science_grade) || 0}
                onValueChange={(value) =>
                  setFormData((prev) => ({ ...prev, science_grade: Math.round(value[0]).toString() }))
                }
                minimumValue={0}
                maximumValue={100}
                step={1}
                minimumTrackTintColor="#3b82f6"
                maximumTrackTintColor="#d1d5db"
                thumbTintColor="#3b82f6"
              />
              <View className="flex-row justify-between mt-2">
                <Text className="text-xs text-gray-500">0%</Text>
                <Text className="text-xs text-gray-500">100%</Text>
              </View>
            </View>

            {/* History Grade */}
            <View className="mb-6">
              <View className="flex-row justify-between items-center mb-2">
                <Text className="text-sm font-medium text-gray-900">History score*</Text>
                <TextInput
                  value={formData.history_grade}
                  onChangeText={(value) => {
                    const num = value === '' ? '' : Math.min(Math.max(parseInt(value) || 0, 0), 100);
                    setFormData((prev) => ({ ...prev, history_grade: num.toString() }));
                  }}
                  keyboardType="numeric"
                  maxLength={3}
                  className="border border-gray-300 rounded px-3 py-1 text-gray-900 font-semibold text-center w-12"
                />
              </View>
              <Slider
                value={Number(formData.history_grade) || 0}
                onValueChange={(value) =>
                  setFormData((prev) => ({ ...prev, history_grade: Math.round(value[0]).toString() }))
                }
                minimumValue={0}
                maximumValue={100}
                step={1}
                minimumTrackTintColor="#3b82f6"
                maximumTrackTintColor="#d1d5db"
                thumbTintColor="#3b82f6"
              />
              <View className="flex-row justify-between mt-2">
                <Text className="text-xs text-gray-500">0%</Text>
                <Text className="text-xs text-gray-500">100%</Text>
              </View>
            </View>
          </View>
        ) : (
          /* HIGH SCHOOL - GPA and Advanced Courses */
          <View>
            {/* GPA */}
            <View className="mb-6">
              <Text className="text-sm font-medium text-gray-700 mb-2">
                Weighted GPA *
              </Text>
              <TextInput
                value={formData.gpa_weighted}
                onChangeText={(value) =>
                  setFormData((prev) => ({ ...prev, gpa_weighted: value }))
                }
                placeholder="e.g., 3.8"
                keyboardType="numeric"
                className="border border-gray-300 rounded-lg px-4 py-3 text-base"
              />
            </View>

            <View className="mb-6">
              <Text className="text-sm font-medium text-gray-700 mb-2">
                GPA out of (default: 4.0)
              </Text>
              <TextInput
                value={formData.gpa_weighted_out_of}
                onChangeText={(value) =>
                  setFormData((prev) => ({ ...prev, gpa_weighted_out_of: value }))
                }
                placeholder="e.g., 4.0"
                keyboardType="numeric"
                className="border border-gray-300 rounded-lg px-4 py-3 text-base"
              />
            </View>

            <Text className="text-base font-medium text-gray-700 mb-4 mt-6">
              Test Scores (Optional)
            </Text>

            {/* SAT Score */}
            <View className="mb-6">
              <View className="flex-row justify-between items-center mb-2">
                <Text className="text-sm font-medium text-gray-700">SAT (400-1600)</Text>
                <Text className="text-base font-bold text-teal-600">
                  {formData.sat_score || 'Not Set'}
                </Text>
              </View>
              <Slider
                value={Number(formData.sat_score) || 400}
                onValueChange={(value) =>
                  setFormData((prev) => ({ ...prev, sat_score: Math.round(value[0]).toString() }))
                }
                minimumValue={400}
                maximumValue={1600}
                step={10}
                minimumTrackTintColor="#14b8a6"
                maximumTrackTintColor="#d1d5db"
                thumbTintColor="#14b8a6"
              />
            </View>

            {/* ACT Score */}
            <View className="mb-6">
              <View className="flex-row justify-between items-center mb-2">
                <Text className="text-sm font-medium text-gray-700">ACT (1-36)</Text>
                <Text className="text-base font-bold text-teal-600">
                  {formData.act_score || 'Not Set'}
                </Text>
              </View>
              <Slider
                value={Number(formData.act_score) || 1}
                onValueChange={(value) =>
                  setFormData((prev) => ({ ...prev, act_score: Math.round(value[0]).toString() }))
                }
                minimumValue={1}
                maximumValue={36}
                step={1}
                minimumTrackTintColor="#14b8a6"
                maximumTrackTintColor="#d1d5db"
                thumbTintColor="#14b8a6"
              />
            </View>

            {/* PSAT Score */}
            <View className="mb-6">
              <View className="flex-row justify-between items-center mb-2">
                <Text className="text-sm font-medium text-gray-700">PSAT (320-1520)</Text>
                <Text className="text-base font-bold text-teal-600">
                  {formData.psat_score || 'Not Set'}
                </Text>
              </View>
              <Slider
                value={Number(formData.psat_score) || 320}
                onValueChange={(value) =>
                  setFormData((prev) => ({ ...prev, psat_score: Math.round(value[0]).toString() }))
                }
                minimumValue={320}
                maximumValue={1520}
                step={10}
                minimumTrackTintColor="#14b8a6"
                maximumTrackTintColor="#d1d5db"
                thumbTintColor="#14b8a6"
              />
            </View>
          </View>
        )}
      </ScrollView>
    );
  }
);

AcademicStep.displayName = 'AcademicStep';

export default AcademicStep;
