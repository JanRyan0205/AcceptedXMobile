import React, { useState, forwardRef, useImperativeHandle, useEffect, useCallback, useMemo } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { useAuth } from '@/contexts/AuthProvider';
import { useAutoSave } from '@/hooks/useAutoSave';
import { useSavePersonalBackground, useStudentResponse } from '@/hooks/useFormQueries';
import ButtonGrid from '@/components/ButtonGrid';
import StyledDropdownPicker from '@/components/StyledDropdownPicker';
import { Country, State, City } from 'country-state-city';
import type { StepRef } from '../../types/score.types';
import type { PersonalBackgroundData } from '@/services/formApi';

interface PersonalBackgroundStepProps {
  onNext?: () => void;
  onPrevious?: () => void;
  clearErrorMessage?: () => void;
  errorMessage?: string;
  setErrorMessage?: (message: string) => void;
  isSubmitting?: boolean;
  onSavingStatusChange?: (status: 'saving' | 'saved' | 'idle' | 'waiting') => void;
  onGradeChange?: (grade: string) => void;
  selectedGrade?: string;
}

const GRADES = [
  '6th Grade',
  '7th Grade',
  '8th Grade',
  '9th Grade',
  '10th Grade',
  '11th Grade',
  '12th Grade',
  'Other',
];

const GRADUATION_YEARS = ['2025', '2026', '2027', '2028', '2029', '2030', '2031', '2032', '2033', '2034', '2035'];

const FAMILY_INCOME_OPTIONS = [
  '$750,000 +',
  '$350,000 - $750,000',
  '$200,000 - $350,000',
  '$100,000 - $200,000',
  '$50,000 - $90,000',
  '$0 - 50,000',
];

const MAJORS = [
  'Undecided',
  'Aerospace Engineering',
  'Bio Engineering',
  'Computer Science',
  'Data Science',
  'Environmental Science',
  'Information Technology',
  'Mechanical Engineering',
  'Electrical Engineering',
  'Computer Engineering',
  'Software Engineering',
  'Civil Engineering',
  'Biomedical Engineering',
  'Industrial Engineering',
  'Accounting',
  'Business Administration',
  'Economics',
  'Finance',
  'Hospitality Management',
  'Human Resources',
  'Marketing',
  'Biochemistry',
  'Biology',
  'Chemistry',
  'Neuroscience',
  'Physics',
  'Public Health',
  'Veterinary Science',
  'African American Studies',
  'Anthropology',
  'Communications',
  'Criminal Justice',
  'Education',
  'History',
  'International Relations',
  'Law',
  'Philosophy',
  'Political Science',
  'Psychology',
  'Sociology',
  'Architecture',
  'Art History',
  'Film Studies',
  'Fine Arts',
  'Graphic Design',
  'Music',
  'Theatre Arts',
  'Writing and Literature',
  'Other',
];

const SDGS = [
  'No Poverty',
  'Zero Hunger',
  'Good Health and Well-being',
  'Quality Education',
  'Gender Equality',
  'Clean Water and Sanitation',
  'Affordable and Clean Energy',
  'Decent Work and Economic Growth',
  'Industry, Innovation and Infrastructure',
  'Reduced Inequalities',
  'Sustainable Cities and Communities',
  'Responsible Consumption and Production',
  'Climate Action',
  'Life Below Water',
  'Life on Land',
  'Peace, Justice and Strong Institutions',
  'Partnerships for the Goals',
];

const PersonalBackgroundStep = forwardRef<StepRef, PersonalBackgroundStepProps>(
  ({ clearErrorMessage, onSavingStatusChange, onGradeChange }, ref) => {
    const { user } = useAuth();
    const savePersonalBackground = useSavePersonalBackground();
    const { data: studentResponseData, isLoading } = useStudentResponse(user?.userId || user?.id);

    const [formData, setFormData] = useState<PersonalBackgroundData>({
      grade: '',
      graduation_year: undefined,
      country: 'US',
      state: '',
      city: '',
      family_income: '',
      major_study_interested: '',
      hobbies: [],
      sustainable_development_goals: [],
    });
    const [hobbyInput, setHobbyInput] = useState('');
    const [hasLoadedData, setHasLoadedData] = useState(false);

    // Get all countries
    const countries = useMemo(() => Country.getAllCountries(), []);

    // Get states based on selected country
    const states = useMemo(
      () => (formData.country ? State.getStatesOfCountry(formData.country) : []),
      [formData.country]
    );

    // Get cities based on selected state
    const cities = useMemo(
      () =>
        formData.country && formData.state
          ? City.getCitiesOfState(formData.country, formData.state)
          : [],
      [formData.country, formData.state]
    );

    // Load existing data from student response
    useEffect(() => {
      if (studentResponseData?.data && !hasLoadedData) {
        const pbData = studentResponseData.data.personalbackgrounds;
        if (pbData) {
          setFormData({
            grade: pbData.grade || '',
            graduation_year: pbData.graduation_year || '',
            country: pbData.country || 'United States',
            state: pbData.state || '',
            city: pbData.city || '',
            family_income: pbData.family_income || '',
            major_study_interested: Array.isArray(pbData.major_study_interested)
              ? pbData.major_study_interested[0] || ''
              : pbData.major_study_interested || '',
            hobbies: pbData.hobbies || [],
            sustainable_development_goals: pbData.sustainable_development_goals || [],
          });
          setHasLoadedData(true);

          // Notify parent of grade
          if (pbData.grade && onGradeChange) {
            onGradeChange(pbData.grade);
          }
        }
      }
    }, [studentResponseData, hasLoadedData, onGradeChange]);

    // Clear state and city if country has no states
    useEffect(() => {
      if (formData.country && states.length === 0) {
        setFormData((prev) => ({ ...prev, state: '', city: '' }));
      }
    }, [formData.country, states.length]);

    // Clear city if state has no cities
    useEffect(() => {
      if (formData.state && cities.length === 0) {
        setFormData((prev) => ({ ...prev, city: '' }));
      }
    }, [formData.state, cities.length]);

    // Auto-save function
    const autoSave = useCallback(async (data: PersonalBackgroundData) => {
      // Don't auto-save if critical fields are missing
      if (!data.grade || !data.graduation_year) {
        console.log('Skipping auto-save: missing required fields');
        return;
      }

      try {
        await savePersonalBackground.mutateAsync({
          ...data,
          graduation_year: data.graduation_year
            ? (typeof data.graduation_year === 'string'
              ? parseInt(data.graduation_year, 10)
              : data.graduation_year)
            : undefined,
          user_id: user?.userId || user?.id,
        });
      } catch (error: any) {
        console.error('Auto-save error:', error);
        console.error('Error details:', error?.response?.data);
      }
    }, [user?.userId, savePersonalBackground]);

    // Auto-save hook
    const { isAutoSaving, hasUnsavedChanges } = useAutoSave({
      data: formData,
      saveFunction: autoSave,
      delay: 2000,
      enabled: !isLoading && hasLoadedData,
      warmupMs: 1500,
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

    // Add hobby
    const addHobby = () => {
      if (hobbyInput.trim() && formData.hobbies.length < 5) {
        setFormData((prev) => ({
          ...prev,
          hobbies: [...prev.hobbies, hobbyInput.trim()],
        }));
        setHobbyInput('');
      }
    };

    // Remove hobby
    const removeHobby = (index: number) => {
      setFormData((prev) => ({
        ...prev,
        hobbies: prev.hobbies.filter((_, i) => i !== index),
      }));
    };

    // Toggle SDG
    const toggleSDG = (sdg: string) => {
      setFormData((prev) => {
        const goals = prev.sustainable_development_goals;
        if (goals.includes(sdg)) {
          return {
            ...prev,
            sustainable_development_goals: goals.filter((g) => g !== sdg),
          };
        } else if (goals.length < 3) {
          return {
            ...prev,
            sustainable_development_goals: [...goals, sdg],
          };
        }
        return prev;
      });
    };

    // Validate and submit
    const validateAndSubmit = async (): Promise<boolean | string> => {
      clearErrorMessage?.();

      // Validation
      if (!formData.grade) return 'Please select your grade.';
      if (!formData.graduation_year) return 'Please select your graduation year.';
      if (!formData.state) return 'Please enter your state.';
      if (!formData.city) return 'Please enter your city.';
      if (!formData.family_income) return 'Please select your household income.';
      if (!formData.major_study_interested) return 'Please select a major you\'re interested in.';
      if (formData.hobbies.length < 3) return 'Add at least 3 interests that you\'re passionate about.';
      if (formData.sustainable_development_goals.length < 1) return 'Select at least 1 global goal that matters most to you.';

      try {
        const payload = {
          ...formData,
          graduation_year: formData.graduation_year
            ? (typeof formData.graduation_year === 'string'
              ? parseInt(formData.graduation_year, 10)
              : formData.graduation_year)
            : undefined,
          user_id: user?.userId || user?.id,
        };

        await savePersonalBackground.mutateAsync(payload);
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

    // Safety check - ensure user is authenticated
    if (!user?.userId && !user?.id) {
      return (
        <View className="items-center justify-center py-12">
          <Text className="text-red-600 text-center">
            Error: User authentication failed. Please log in again.
          </Text>
        </View>
      );
    }

    return (
      <View>
        {/* Grade */}
        <View className="mb-6">
          <Text className="text-md font-medium text-gray-700 mb-3">What grade are you in?*</Text>
          <ButtonGrid
            options={GRADES}
            selectedValue={formData.grade}
            onSelect={(value) => {
              setFormData((prev) => ({ ...prev, grade: value }));
              onGradeChange?.(value);
            }}
            columns={4}
            gap={2}
          />
        </View>

        {/* Graduation Year */}
        <View className="mb-6">
          <Text className="text-md font-medium text-gray-700 mb-2 mt-4">What is your expected graduation year?*</Text>
          <StyledDropdownPicker
            selectedValue={formData.graduation_year}
            onValueChange={(value) =>
              setFormData((prev) => ({ ...prev, graduation_year: parseInt(value as string, 10) }))
            }
            items={GRADUATION_YEARS.map((year) => ({
              label: year,
              value: year,
            }))}
            placeholder="Select graduation year"
          />
        </View>

        {/* Country */}
        <View className="mb-6">
          <Text className="text-md font-medium text-gray-700 mb-2 mt-4">Where are you located? *</Text>
          <StyledDropdownPicker
            selectedValue={formData.country}
            onValueChange={(value) => {
              setFormData((prev) => ({ ...prev, country: value as string, state: '', city: '' }));
            }}
            items={countries.map((country) => ({
              label: country.name,
              value: country.isoCode,
            }))}
            placeholder="Select your country"
          />
        </View>

        {/* State and City - Side by side, only show if country has states/cities */}
        {formData.country && states.length > 0 && (
          <View className="mb-6 flex-row gap-3">
            {/* State - Show only if country has states */}
            <View className="flex-1">
              <StyledDropdownPicker
                selectedValue={formData.state}
                onValueChange={(value) => {
                  setFormData((prev) => ({ ...prev, state: value as string, city: '' }));
                }}
                items={states.map((state) => ({
                  label: state.name,
                  value: state.isoCode,
                }))}
                placeholder="Select state"
              />
            </View>

            {/* City - Only show if state is selected AND state has cities */}
            {formData.state && cities.length > 0 && (
              <View className="flex-1">
                <StyledDropdownPicker
                  selectedValue={formData.city}
                  onValueChange={(value) => {
                    setFormData((prev) => ({ ...prev, city: value as string }));
                  }}
                  items={cities.map((city) => ({
                    label: city.name,
                    value: city.name,
                  }))}
                  placeholder="Select city"
                />
              </View>
            )}
          </View>
        )}

        {/* Family Income */}
        <View className="mb-6">
          <Text className="text-md font-medium text-gray-700 mb-2 mt-4">What is your household income?*</Text>
          <StyledDropdownPicker
            selectedValue={formData.family_income}
            onValueChange={(value) =>
              setFormData((prev) => ({ ...prev, family_income: value as string }))
            }
            items={FAMILY_INCOME_OPTIONS.map((income) => ({
              label: income,
              value: income,
            }))}
            placeholder="Select income range"
          />
        </View>

        {/* Major */}
        <View className="mb-6">
          <Text className="text-md  font-medium text-gray-700 mb-2 mt-4">
            What major are you interested in?*

          </Text>
          <StyledDropdownPicker
            selectedValue={formData.major_study_interested || ''}
            onValueChange={(value) =>
              setFormData((prev) => ({
                ...prev,
                major_study_interested: value as string,
              }))
            }
            items={MAJORS.map((major) => ({
              label: major,
              value: major,
            }))}
            placeholder="Select a major"
          />
        </View>

        {/* Hobbies */}
        <View className="mb-6">
          <Text className="text-md font-medium text-gray-700 mt-4">
            What are some of your interests?*
          </Text>
          <Text className="text-sm text-gray-500 mb-2 mt-1">Add at least 3 interests that you're passionate about.</Text>
          <View className="flex-row mb-3">
            <TextInput
              value={hobbyInput}
              onChangeText={setHobbyInput}
              placeholder="Add an interest..."
              placeholderTextColor="#9ca3af"
              className="flex-1 text-sm text-gray-900 mr-2 border border-gray-200 rounded py-2"
              style={{
                borderRadius: 10.5,
                paddingHorizontal: 10.5,
                fontFamily: 'SF Pro Display',
              }}
            />
            <TouchableOpacity
              onPress={addHobby}
              className="border border-orange-500 px-4 py-2.5 rounded-lg items-center justify-center"
            >
              <Text className="text-orange-500 font-semibold">+ Add</Text>
            </TouchableOpacity>
          </View>
          <View className="flex-row flex-wrap">
            {formData.hobbies.map((hobby, index) => (
              <View
                key={index}
                className="px-2 py-1 rounded-full mr-2 mb-2 flex-row items-center bg-blue-500/20"
              >
                <Text className="text-blue-500 mr-1">{hobby}</Text>
                <TouchableOpacity onPress={() => removeHobby(index)}>
                  <Text className="text-blue-500 font-bold">×</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        </View>

        {/* SDGs */}
        <View className="mb-6">
          <Text className="text-md font-medium text-gray-700 mb-2 mt-4">
            Which Sustainable Development Goals (SDGs) are you passionate about?*
          </Text>
          <Text className="text-sm text-gray-500 mb-2">Select the global goals that matter most to you.</Text>
          <StyledDropdownPicker
            selectedValue=""
            onValueChange={(value) => {
              if (value && !formData.sustainable_development_goals.includes(value as string)) {
                if (formData.sustainable_development_goals.length < 3) {
                  setFormData((prev) => ({
                    ...prev,
                    sustainable_development_goals: [...prev.sustainable_development_goals, value as string],
                  }));
                }
              }
            }}
            items={SDGS.filter((sdg) => !formData.sustainable_development_goals.includes(sdg)).map((sdg) => ({
              label: sdg,
              value: sdg,
            }))}
            placeholder="Select an SDG"
          />
          <View className="flex-row flex-wrap mt-3">
            {formData.sustainable_development_goals.map((sdg) => (
              <View
                key={sdg}
                className="px-2 py-1 rounded-full mr-2 mb-2 flex-row items-center bg-blue-500/20"
              >
                <Text className="text-blue-500 mr-1">{sdg}</Text>
                <TouchableOpacity onPress={() => toggleSDG(sdg)}>
                  <Text className="text-blue-500 font-bold">×</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
          <Text className="text-xs text-gray-500 mt-2">
            Selected: {formData.sustainable_development_goals.length} / 3
          </Text>
        </View>
      </View>
    );
  }
);

PersonalBackgroundStep.displayName = 'PersonalBackgroundStep';

export default PersonalBackgroundStep;
