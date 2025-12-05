/**
 * SocialValidationStep - Enhanced version matching AcceptedX website
 * Handles social validation items (media appearances, publications, awards)
 */

import React, { useState, forwardRef, useImperativeHandle, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, ScrollView, ActivityIndicator } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { useAuth } from '@/contexts/AuthProvider';
import { useStudentResponse } from '@/hooks/useFormQueries';
import type { StepRef } from '../../types/score.types';

interface SocialValidationStepProps {
  onNext?: () => void;
  onPrevious?: () => void;
  clearErrorMessage?: () => void;
  errorMessage?: string;
  setErrorMessage?: (message: string) => void;
  isSubmitting?: boolean;
  onSavingStatusChange?: (status: 'saving' | 'saved' | 'idle' | 'waiting') => void;
}

interface SocialItem {
  type: string;
  description: string;
  isNewItem?: boolean;
}

const SOCIAL_VALIDATION_TYPES = [
  'TV Appearance',
  'Blogsite',
  'Youtube Appearance',
  'Newspaper/Magazine',
  'Fair',
  'Social Event',
  'Podcast',
  'Journal',
  'Award',
  'Film Festival',
  'Conference',
  'Other',
];

const SocialValidationStep = forwardRef<StepRef, SocialValidationStepProps>(
  ({ clearErrorMessage, onSavingStatusChange }, ref) => {
    const { user } = useAuth();
    const { data: studentResponseData, isLoading } = useStudentResponse(user?.userId || user?.id);

    const [socialItems, setSocialItems] = useState<SocialItem[]>([]);
    const [showAddModal, setShowAddModal] = useState(false);
    const [currentItem, setCurrentItem] = useState<SocialItem>({
      type: '',
      description: '',
    });

    const [hasLoadedData, setHasLoadedData] = useState(false);

    // Load existing data
    useEffect(() => {
      if (studentResponseData?.data && !hasLoadedData) {
        const socialData = studentResponseData.data.socials;
        if (socialData?.featured_in) {
          setSocialItems(socialData.featured_in);
        }
        setHasLoadedData(true);
      }
    }, [studentResponseData, hasLoadedData]);

    // Set status to saved after loading
    useEffect(() => {
      if (hasLoadedData) {
        onSavingStatusChange?.('saved');
      }
    }, [hasLoadedData, onSavingStatusChange]);

    const openAddModal = () => {
      setCurrentItem({
        type: '',
        description: '',
      });
      setShowAddModal(true);
    };

    const handleSaveItem = () => {
      if (!currentItem.type) {
        Alert.alert('Error', 'Please select a type');
        return;
      }
      if (!currentItem.description.trim()) {
        Alert.alert('Error', 'Please add a description');
        return;
      }

      const newItem = { ...currentItem, isNewItem: true };
      setSocialItems([...socialItems, newItem]);
      setShowAddModal(false);
      Alert.alert('Success', 'Social validation added. It will be saved when you submit the form.');
    };

    const removeItem = (index: number) => {
      Alert.alert(
        'Confirm Delete',
        'Are you sure you want to remove this item?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Delete',
            style: 'destructive',
            onPress: () => {
              setSocialItems(socialItems.filter((_, i) => i !== index));
            },
          },
        ]
      );
    };

    // Validate and submit
    const validateAndSubmit = async (): Promise<boolean | string> => {
      clearErrorMessage?.();

      // Social validation is optional, so no required fields
      return true;
    };

    useImperativeHandle(ref, () => ({
      validateAndSubmit,
    }));

    if (isLoading && !hasLoadedData) {
      return (
        <View className="items-center justify-center py-12">
          <ActivityIndicator size="large" color="#14b8a6" />
          <Text className="mt-4 text-gray-600">Loading your social validation...</Text>
        </View>
      );
    }

    return (
      <ScrollView>
        <Text className="text-lg font-semibold text-gray-900 mb-2">
          Social Validation
        </Text>
        <Text className="text-sm text-gray-600 mb-6">
          Share instances where you have been publicly recognized, featured, or awarded.
        </Text>

        <TouchableOpacity
          onPress={openAddModal}
          className="bg-teal-500 px-6 py-3 rounded-lg mb-6"
        >
          <Text className="text-white font-semibold text-center">+ Add Recognition</Text>
        </TouchableOpacity>

        {socialItems.length === 0 ? (
          <View className="bg-gray-50 p-6 rounded-lg border border-gray-200">
            <Text className="text-gray-500 text-center">
              No social validation added yet. This section is optional but can strengthen your
              profile!
            </Text>
          </View>
        ) : (
          socialItems.map((item, index) => (
            <View
              key={index}
              className="bg-white p-4 rounded-lg mb-4 border border-gray-300"
            >
              <View className="flex-row justify-between items-start">
                <View className="flex-1">
                  <View className="bg-teal-100 px-3 py-1 rounded-full self-start mb-2">
                    <Text className="text-teal-800 text-xs font-semibold">{item.type}</Text>
                  </View>
                  <Text className="text-sm text-gray-700">{item.description}</Text>
                </View>
                <TouchableOpacity
                  onPress={() => removeItem(index)}
                  className="ml-3 p-2"
                >
                  <Text className="text-red-500 font-bold text-lg">×</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}

        <View className="mt-6 bg-blue-50 p-4 rounded-lg border border-blue-200">
          <Text className="text-sm text-blue-900 font-semibold mb-2">
            💡 Examples of Social Validation:
          </Text>
          <Text className="text-sm text-blue-800 mb-1">
            • Featured in local/national media for your achievements
          </Text>
          <Text className="text-sm text-blue-800 mb-1">
            • Invited to speak at conferences or events
          </Text>
          <Text className="text-sm text-blue-800 mb-1">
            • Published articles or research in journals
          </Text>
          <Text className="text-sm text-blue-800 mb-1">• Awards and recognitions</Text>
          <Text className="text-sm text-blue-800">
            • Appearances in podcasts, videos, or documentaries
          </Text>
        </View>

        {/* Add Item Modal */}
        {showAddModal && (
          <View className="absolute inset-0 bg-black/50 justify-center items-center p-6">
            <View className="bg-white rounded-lg p-6 w-full max-w-md">
              <Text className="text-xl font-bold text-gray-900 mb-4">Add Social Validation</Text>

              {/* Type */}
              <View className="mb-4">
                <Text className="text-sm font-medium text-gray-700 mb-2">Type *</Text>
                <View className="border border-gray-300 rounded-lg">
                  <Picker
                    selectedValue={currentItem.type}
                    onValueChange={(value) => setCurrentItem({ ...currentItem, type: value })}
                  >
                    <Picker.Item label="Select type" value="" />
                    {SOCIAL_VALIDATION_TYPES.map((type) => (
                      <Picker.Item key={type} label={type} value={type} />
                    ))}
                  </Picker>
                </View>
              </View>

              {/* Description */}
              <View className="mb-6">
                <Text className="text-sm font-medium text-gray-700 mb-2">Description *</Text>
                <TextInput
                  value={currentItem.description}
                  onChangeText={(text) => setCurrentItem({ ...currentItem, description: text })}
                  placeholder="Describe the recognition, where it appeared, and its significance"
                  multiline
                  numberOfLines={5}
                  className="border border-gray-300 rounded-lg px-4 py-3 text-base"
                />
              </View>

              <View className="flex-row gap-3">
                <TouchableOpacity
                  onPress={() => setShowAddModal(false)}
                  className="flex-1 bg-gray-200 py-3 rounded-lg"
                >
                  <Text className="text-gray-700 font-semibold text-center">Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handleSaveItem}
                  className="flex-1 bg-teal-500 py-3 rounded-lg"
                >
                  <Text className="text-white font-semibold text-center">Add</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}
      </ScrollView>
    );
  }
);

SocialValidationStep.displayName = 'SocialValidationStep';

export default SocialValidationStep;
