/**
 * ExtracurricularStep - Enhanced version matching AcceptedX website
 * Handles clubs, competitions, internships, and community service with CRUD operations
 */

import React, { useState, forwardRef, useImperativeHandle, useEffect, useCallback } from 'react';
import { View, Text, TouchableOpacity, Alert, ScrollView, ActivityIndicator, Animated, Modal, TextInput } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { Slider } from '@miblanchard/react-native-slider';
import FeatherIcon from 'react-native-vector-icons/Feather';
import { useAuth } from '@/contexts/AuthProvider';
import { useStudentResponse, useCreateClub, useCreateCompetition, useCreateInternship, useCreateCommunityService, useDeleteClub, useDeleteCompetition, useDeleteInternship, useDeleteCommunityService, useCreateSport, useDeleteSport } from '@/hooks/useFormQueries';
import type { StepRef } from '../../types/score.types';

interface ExtracurricularStepProps {
  onNext?: () => void;
  onPrevious?: () => void;
  clearErrorMessage?: () => void;
  errorMessage?: string;
  setErrorMessage?: (message: string) => void;
  isSubmitting?: boolean;
  onSavingStatusChange?: (status: 'saving' | 'saved' | 'idle' | 'waiting') => void;
}

type ActivityType = 'club' | 'competition' | 'internship' | 'service' | 'sport';

interface ActivityItem {
  _id?: string;
  name?: string;
  title?: string;
  position?: string;
  role?: string;
  hours?: number;
  hours_each_week?: number;
  total_hours?: number;
  organization?: string;
  description?: string;
  what_you_did?: string;
  why_important_to?: string;
  recognition_status?: boolean;
  recognition?: string;
  where?: string;
  years?: string;
  story?: string;
  competition_won?: string;
  competition_won_status?: string;
  level?: string;
}

const ExtracurricularStep = forwardRef<StepRef, ExtracurricularStepProps>(
  ({ clearErrorMessage, onSavingStatusChange }, ref) => {
    const { user } = useAuth();
    const { data: studentResponseData, isLoading } = useStudentResponse(user?.userId || user?.id);

      // Initialize mutations
      const createClubMutation = useCreateClub();
      const createCompetitionMutation = useCreateCompetition();
      const createInternshipMutation = useCreateInternship();
      const createCommunityServiceMutation = useCreateCommunityService();
      const createSportMutation = useCreateSport();
      const deleteClubMutation = useDeleteClub();
      const deleteCompetitionMutation = useDeleteCompetition();
      const deleteInternshipMutation = useDeleteInternship();
      const deleteCommunityServiceMutation = useDeleteCommunityService();
      const deleteSportMutation = useDeleteSport();

      const [clubs, setClubs] = useState<ActivityItem[]>([]);
      const [competitions, setCompetitions] = useState<ActivityItem[]>([]);
      const [internships, setInternships] = useState<ActivityItem[]>([]);
      const [services, setServices] = useState<ActivityItem[]>([]);
      const [sports, setSports] = useState<ActivityItem[]>([]);

      const [showClubModal, setShowClubModal] = useState(false);
      const [showCompetitionModal, setShowCompetitionModal] = useState(false);
      const [showInternshipModal, setShowInternshipModal] = useState(false);
      const [showServiceModal, setShowServiceModal] = useState(false);
      const [showSportModal, setShowSportModal] = useState(false);

      // Loading states for each modal
      const [isClubSaving, setIsClubSaving] = useState(false);
      const [isCompetitionSaving, setIsCompetitionSaving] = useState(false);
      const [isInternshipSaving, setIsInternshipSaving] = useState(false);
      const [isServiceSaving, setIsServiceSaving] = useState(false);
      const [isSportSaving, setIsSportSaving] = useState(false);

      const [currentItem, setCurrentItem] = useState<ActivityItem>({
        name: '',
        position: '',
        role: '',
        hours_each_week: 0,
        total_hours: undefined,
      });

      // Competition-specific state
      const [competitionLevel, setCompetitionLevel] = useState<string>('');
      const [competitionWonStatus, setCompetitionWonStatus] = useState<string>('');

      // Service-specific state
      const [serviceHours, setServiceHours] = useState<number>(0);

      const [duration, setDuration] = useState('');

      const sportScrollRef = React.useRef<ScrollView>(null);
      const fadeAnim = React.useRef(new Animated.Value(0)).current;

      const [hasLoadedData, setHasLoadedData] = useState(false);

      // Load existing data - syncs whenever studentResponseData changes (including after saves)
      useEffect(() => {
        if (studentResponseData?.data) {
          const extracurriculars = studentResponseData.data.extracurriculars;
          if (extracurriculars) {
            setClubs(extracurriculars.clubDetails || []);
            setCompetitions(extracurriculars.competitionDetails || []);
            setInternships(extracurriculars.internshipDetails || []);
            setServices(extracurriculars.servicesDetails || []);
            setSports(extracurriculars.sportDetails || []);
            setHasLoadedData(true);
          }
        }
      }, [studentResponseData]);

      // Since this step manages multiple items with individual mutations,
      // we set status to 'saved' after initial load
      useEffect(() => {
        if (hasLoadedData) {
          onSavingStatusChange?.('saved');
        }
      }, [hasLoadedData, onSavingStatusChange]);


      const removeItem = async (type: ActivityType, index: number) => {
        Alert.alert(
          'Confirm Delete',
          'Are you sure you want to remove this item?',
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Delete',
              style: 'destructive',
              onPress: async () => {
                try {
                  switch (type) {
                    case 'club':
                      const club = clubs[index];
                      if (club._id) {
                        await deleteClubMutation.mutateAsync({ id: club._id, user_id: user?.userId || user?.id });
                      }
                      setClubs(clubs.filter((_, i) => i !== index));
                      break;
                    case 'competition':
                      const competition = competitions[index];
                      if (competition._id) {
                        await deleteCompetitionMutation.mutateAsync({ id: competition._id, user_id: user?.userId || user?.id });
                      }
                      setCompetitions(competitions.filter((_, i) => i !== index));
                      break;
                    case 'internship':
                      const internship = internships[index];
                      if (internship._id) {
                        await deleteInternshipMutation.mutateAsync({ id: internship._id, user_id: user?.userId || user?.id });
                      }
                      setInternships(internships.filter((_, i) => i !== index));
                      break;
                    case 'service':
                      const service = services[index];
                      if (service._id) {
                        await deleteCommunityServiceMutation.mutateAsync({ id: service._id, user_id: user?.userId || user?.id });
                      }
                      setServices(services.filter((_, i) => i !== index));
                      break;
                    case 'sport':
                      const sport = sports[index];
                      if (sport._id) {
                        await deleteSportMutation.mutateAsync({ id: sport._id, user_id: user?.userId || user?.id });
                      }
                      setSports(sports.filter((_, i) => i !== index));
                      break;
                  }
                } catch (error) {
                  console.error('Error deleting item:', error);
                  Alert.alert('Error', 'Failed to delete item. Please try again.');
                }
              },
            },
          ]
        );
      };

      // Modal functions for each activity type
      const openModal = (type: 'club' | 'competition' | 'internship' | 'service' | 'sport') => {
        setCurrentItem({ name: '', position: '', role: '', hours_each_week: 0, total_hours: undefined, where: '', years: '' });
        setDuration('');
        // Reset competition-specific state
        setCompetitionLevel('');
        setCompetitionWonStatus('');
        // Reset service-specific state
        setServiceHours(0);

        switch (type) {
          case 'club':
            setShowClubModal(true);
            break;
          case 'competition':
            setShowCompetitionModal(true);
            break;
          case 'internship':
            setShowInternshipModal(true);
            break;
          case 'service':
            setShowServiceModal(true);
            break;
          case 'sport':
            setShowSportModal(true);
            setTimeout(() => sportScrollRef.current?.scrollTo({ y: 0, animated: false }), 100);
            break;
        }
      };

      const closeModal = (type: 'club' | 'competition' | 'internship' | 'service' | 'sport') => {
        switch (type) {
          case 'club':
            setShowClubModal(false);
            break;
          case 'competition':
            setShowCompetitionModal(false);
            break;
          case 'internship':
            setShowInternshipModal(false);
            break;
          case 'service':
            setShowServiceModal(false);
            break;
          case 'sport':
            setShowSportModal(false);
            break;
        }
      };

      const handleSaveItem = async (type: 'club' | 'competition' | 'internship' | 'service' | 'sport') => {
        if (!currentItem.name.trim()) {
          Alert.alert('Error', 'Please enter a name');
          return;
        }

        // Service-specific validation: require EITHER hours OR total_hours
        if (type === 'service') {
          if (!currentItem.organization?.trim()) {
            Alert.alert('Error', 'Please enter organization name');
            return;
          }
          // Match website validation: require either serviceHours or total_hours to be > 0
          if ((!serviceHours || serviceHours <= 0) && (!currentItem.total_hours || currentItem.total_hours <= 0)) {
            Alert.alert('Error', 'Please specify either weekly hours or total hours.');
            return;
          }
        }

        // Store previous state for rollback in case of error
        const previousClubs = clubs;
        const previousCompetitions = competitions;
        const previousInternships = internships;
        const previousServices = services;
        const previousSports = sports;

        try {
          const userId = user?.userId || user?.id;
          if (!userId) {
            Alert.alert('Error', 'User ID not found');
            return;
          }

          // Set saving state
          switch (type) {
            case 'club':
              setIsClubSaving(true);
              break;
            case 'competition':
              setIsCompetitionSaving(true);
              break;
            case 'internship':
              setIsInternshipSaving(true);
              break;
            case 'service':
              setIsServiceSaving(true);
              break;
            case 'sport':
              setIsSportSaving(true);
              break;
          }

          // Prepare data based on type
          let apiData: any = {
            ...currentItem,
            user_id: userId,
            // Convert numbers to strings for API (backend expects strings)
            // Use different check for 0 values since 0 is falsy
            hours_each_week: currentItem.hours_each_week !== undefined && currentItem.hours_each_week !== null
              ? currentItem.hours_each_week.toString()
              : undefined,
            total_hours: currentItem.total_hours !== undefined && currentItem.total_hours !== null
              ? currentItem.total_hours.toString()
              : undefined,
          };

          // Add duration field for clubs (maps to 'how_long' in API)
          if (type === 'club' && duration) {
            apiData.how_long = duration;
          }

          // Add competition-specific fields
          if (type === 'competition') {
            apiData.level = competitionLevel;
            apiData.competition_won_status = competitionWonStatus;
            // Only include competition_won if user selected "Yes"
            if (competitionWonStatus !== 'Yes') {
              apiData.competition_won = '';
            } else {
              apiData.competition_won = currentItem.competition_won || '';
            }
          }

          // Add service-specific fields
          if (type === 'service') {
            // Map 'name' to 'title' for services (required field)
            apiData.title = apiData.name;
            delete apiData.name;

            // Services use 'hours' for weekly hours (not hours_each_week)
            // Ensure serviceHours is converted and included
            apiData.hours = serviceHours.toString();
            delete apiData.hours_each_week;

            // total_hours is already converted to string in generic section above (lines 288-290)
            // Both 'hours' and 'total_hours' are sent to the backend
            // This matches the website's API payload structure
          }

          // Remove isNewItem flag for API
          delete apiData.isNewItem;

          // Optimistic update - immediately add to local state for better UX
          switch (type) {
            case 'club':
              // Include duration and ensure total_hours is included in optimistic update
              const clubData = {
                ...apiData,
                how_long: duration || undefined,
                total_hours: apiData.total_hours,  // Explicitly include total_hours
              };
              setClubs([...clubs, clubData]);
              break;
            case 'competition':
              setCompetitions([...competitions, apiData]);
              break;
            case 'internship':
              setInternships([...internships, apiData]);
              break;
            case 'service':
              // Include hours and total_hours for services
              const serviceData = {
                ...apiData,
                hours: apiData.hours,                     // Hours per week
                total_hours: apiData.total_hours,         // Total hours (optional, but saved to DB)
              };
              setServices([...services, serviceData]);
              break;
            case 'sport':
              setSports([...sports, apiData]);
              break;
          }

          // Call appropriate mutation
          switch (type) {
            case 'club':
              await createClubMutation.mutateAsync(apiData);
              break;
            case 'competition':
              await createCompetitionMutation.mutateAsync(apiData);
              break;
            case 'internship':
              await createInternshipMutation.mutateAsync(apiData);
              break;
            case 'service':
              await createCommunityServiceMutation.mutateAsync(apiData);
              break;
            case 'sport':
              await createSportMutation.mutateAsync(apiData);
              break;
          }

          // Close modal and show success
          closeModal(type);
          Alert.alert('Success', `${type.charAt(0).toUpperCase() + type.slice(1)} added successfully!`);
        } catch (error) {
          console.error(`Error saving ${type}:`, error);
          Alert.alert('Error', `Failed to save ${type}. Please try again.`);

          // Rollback optimistic update on error
          setClubs(previousClubs);
          setCompetitions(previousCompetitions);
          setInternships(previousInternships);
          setServices(previousServices);
          setSports(previousSports);
        } finally {
          // Clear saving state
          setIsClubSaving(false);
          setIsCompetitionSaving(false);
          setIsInternshipSaving(false);
          setIsServiceSaving(false);
          setIsSportSaving(false);
        }
      };

      // Validate and submit
      const validateAndSubmit = async (): Promise<boolean | string> => {
        clearErrorMessage?.();

        // Optional: Can require at least one activity
        // const totalActivities = clubs.length + competitions.length + internships.length + services.length;
        // if (totalActivities === 0) {
        //   return 'Please add at least one extracurricular activity.';
        // }

        // For this step, we just validate that the data is ready
        // The actual mutations will be handled by the backend when needed
        return true;
      };

      useImperativeHandle(ref, () => ({
        validateAndSubmit,
      }));

      if (isLoading && !hasLoadedData) {
        return (
          <View className="items-center justify-center py-12">
            <ActivityIndicator size="large" color="#14b8a6" />
            <Text className="mt-4 text-gray-600">Loading your activities...</Text>
          </View>
        );
      }

      return (
        <>
          <ScrollView>
            <Text className="text-lg font-semibold text-gray-900 mb-1">
              Extracurriculars
            </Text>

            {/* Clubs & Teams Section */}
            <View className="mb-6">
              <View className="mb-3">
                <Text className="text-sm font-medium text-gray-900">
                  List your clubs
                  <Text className="font-normal text-gray-500">. If applicable</Text>
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => openModal('club')}
                className="border-2 border-orange-500 px-4 py-3 rounded-lg items-center flex-row justify-center"
              >
                <FeatherIcon name="plus" size={20} color="#ea580c" />
                <Text className="text-orange-500 font-semibold text-base ml-2">Add clubs</Text>
              </TouchableOpacity>
              {clubs.length > 0 && (
                <View className="mt-4">
                  {clubs.map((item, index) => (
                    <View
                      key={index}
                      className="bg-gray-50 p-4 rounded-lg mb-3 border border-gray-200"
                    >
                      <View className="flex-row justify-between items-start">
                        <View className="flex-1">
                          <Text className="text-base font-semibold text-gray-900">{item.name}</Text>
                          {item.position && (
                            <Text className="text-sm text-gray-600 mt-1">{item.position}</Text>
                          )}
                          {item.hours_each_week && (
                            <Text className="text-sm text-gray-600 mt-1">
                              {item.hours_each_week} hours/week
                            </Text>
                          )}
                          {item.total_hours && (
                            <Text className="text-sm text-gray-600 mt-1">
                              {item.total_hours} total hours
                            </Text>
                          )}
                        </View>
                        <TouchableOpacity
                          onPress={() => removeItem('club', index)}
                          className="ml-3 p-2"
                        >
                          <FeatherIcon name="x" size={20} color="#ef4444" />
                        </TouchableOpacity>
                      </View>
                    </View>
                  ))}
                </View>
              )}
            </View>

            {/* Sports Section */}
            <View className="mb-6">
              <View className="mb-3">
                <Text className="text-sm font-medium text-gray-900">
                  List your sports
                  <Text className="font-normal text-gray-500">. If applicable</Text>
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => openModal('sport')}
                className="border-2 border-orange-500 px-4 py-3 rounded-lg items-center flex-row justify-center"
              >
                <FeatherIcon name="plus" size={20} color="#ea580c" />
                <Text className="text-orange-500 font-semibold text-base ml-2">Add sports</Text>
              </TouchableOpacity>
              {sports.length > 0 && (
                <View className="mt-4">
                  {sports.map((item, index) => (
                    <View
                      key={index}
                      className="bg-gray-50 p-4 rounded-lg mb-3 border border-gray-200"
                    >
                      <View className="flex-row justify-between items-start">
                        <View className="flex-1">
                          <Text className="text-base font-semibold text-gray-900">{item.name}</Text>
                          {item.where && (
                            <Text className="text-sm text-gray-600 mt-1">{item.where}</Text>
                          )}
                          {item.position && (
                            <Text className="text-sm text-gray-600 mt-1">{item.position}</Text>
                          )}
                          {item.years && (
                            <Text className="text-sm text-gray-600 mt-1">{item.years}</Text>
                          )}
                        </View>
                        <TouchableOpacity
                          onPress={() => removeItem('sport', index)}
                          className="ml-3 p-2"
                        >
                          <FeatherIcon name="x" size={20} color="#ef4444" />
                        </TouchableOpacity>
                      </View>
                    </View>
                  ))}
                </View>
              )}
            </View>

            {/* Competitions & Awards Section */}
            <View className="mb-6">
              <View className="mb-3">
                <Text className="text-sm font-medium text-gray-900">
                  List your competitions
                  <Text className="font-normal text-gray-500">. If applicable</Text>
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => openModal('competition')}
                className="border-2 border-orange-500 px-4 py-3 rounded-lg items-center flex-row justify-center"
              >
                <FeatherIcon name="plus" size={20} color="#ea580c" />
                <Text className="text-orange-500 font-semibold text-base ml-2">Add competitions</Text>
              </TouchableOpacity>
              {competitions.length > 0 && (
                <View className="mt-4">
                  {competitions.map((item, index) => (
                    <View
                      key={index}
                      className="bg-gray-50 p-4 rounded-lg mb-3 border border-gray-200"
                    >
                      <View className="flex-row justify-between items-start">
                        <View className="flex-1">
                          <Text className="text-base font-semibold text-gray-900">{item.name}</Text>
                          {item.organization && (
                            <Text className="text-sm text-gray-600 mt-1">{item.organization}</Text>
                          )}
                          {item.level && (
                            <Text className="text-sm text-gray-600 mt-1 capitalize">Level: {item.level}</Text>
                          )}
                          {item.competition_won_status && (
                            <Text className="text-sm text-gray-600 mt-1">Won: {item.competition_won_status}</Text>
                          )}
                          {item.competition_won_status === 'Yes' && item.competition_won && (
                            <Text className="text-sm text-gray-600 mt-1">Placement: {item.competition_won}</Text>
                          )}
                        </View>
                        <TouchableOpacity
                          onPress={() => removeItem('competition', index)}
                          className="ml-3 p-2"
                        >
                          <FeatherIcon name="x" size={20} color="#ef4444" />
                        </TouchableOpacity>
                      </View>
                    </View>
                  ))}
                </View>
              )}
            </View>

            {/* Internships & Shadowing Section */}
            <View className="mb-6">
              <View className="mb-3">
                <Text className="text-sm font-medium text-gray-900">
                  List your internships
                  <Text className="font-normal text-gray-500">. If applicable</Text>
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => openModal('internship')}
                className="border-2 border-orange-500 px-4 py-3 rounded-lg items-center flex-row justify-center"
              >
                <FeatherIcon name="plus" size={20} color="#ea580c" />
                <Text className="text-orange-500 font-semibold text-base ml-2">Add internships</Text>
              </TouchableOpacity>
              {internships.length > 0 && (
                <View className="mt-4">
                  {internships.map((item, index) => (
                    <View
                      key={index}
                      className="bg-gray-50 p-4 rounded-lg mb-3 border border-gray-200"
                    >
                      <View className="flex-row justify-between items-start">
                        <View className="flex-1">
                          <Text className="text-base font-semibold text-gray-900">{item.name}</Text>
                          {item.role && (
                            <Text className="text-sm text-gray-600 mt-1">{item.role}</Text>
                          )}
                          {item.story && (
                            <Text className="text-sm text-gray-600 mt-1">{item.story}</Text>
                          )}
                        </View>
                        <TouchableOpacity
                          onPress={() => removeItem('internship', index)}
                          className="ml-3 p-2"
                        >
                          <FeatherIcon name="x" size={20} color="#ef4444" />
                        </TouchableOpacity>
                      </View>
                    </View>
                  ))}
                </View>
              )}
            </View>

            {/* Community Service Section */}
            <View className="mb-6">
              <View className="mb-3">
                <Text className="text-sm font-medium text-gray-900">
                  List your community/service
                  <Text className="font-normal text-gray-500">. If applicable</Text>
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => openModal('service')}
                className="border-2 border-orange-500 px-4 py-3 rounded-lg items-center flex-row justify-center"
              >
                <FeatherIcon name="plus" size={20} color="#ea580c" />
                <Text className="text-orange-500 font-semibold text-base ml-2">Add community service</Text>
              </TouchableOpacity>
              {services.length > 0 && (
                <View className="mt-4">
                  {services.map((item, index) => (
                    <View
                      key={index}
                      className="bg-gray-50 p-4 rounded-lg mb-3 border border-gray-200"
                    >
                      <View className="flex-row justify-between items-start">
                        <View className="flex-1">
                          <Text className="text-base font-semibold text-gray-900">{item.title || item.name}</Text>
                          {item.organization && (
                            <Text className="text-sm text-gray-600 mt-1">{item.organization}</Text>
                          )}
                          {item.hours && (
                            <Text className="text-sm text-gray-600 mt-1">{item.hours} hours/week</Text>
                          )}
                          {item.total_hours && (
                            <Text className="text-sm text-gray-600 mt-1">{item.total_hours} total hours</Text>
                          )}
                        </View>
                        <TouchableOpacity
                          onPress={() => removeItem('service', index)}
                          className="ml-3 p-2"
                        >
                          <FeatherIcon name="x" size={20} color="#ef4444" />
                        </TouchableOpacity>
                      </View>
                    </View>
                  ))}
                </View>
              )}
            </View>

          </ScrollView>

          {/* Club Modal */}
          <Modal
            visible={showClubModal}
            animationType="slide"
            transparent={true}
            onRequestClose={() => closeModal('club')}
          >
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.5)' }}>
              <View style={{ backgroundColor: 'white', borderRadius: 12, width: '90%', maxWidth: 500, maxHeight: '85%' }}>
                {/* Header */}
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: '#e5e7eb' }}>
                  <Text className="text-xl font-semibold text-gray-900">Add club</Text>
                  <TouchableOpacity onPress={() => closeModal('club')}>
                    <FeatherIcon name="x" size={24} color="#6b7280" />
                  </TouchableOpacity>
                </View>

                {/* Body */}
                <ScrollView style={{ padding: 16 }}>
                  <View className="mb-5">
                    <Text className="text-sm font-medium text-gray-900 mb-2">Name of Club</Text>
                    <TextInput
                      value={currentItem.name}
                      onChangeText={(text) => setCurrentItem({ ...currentItem, name: text })}
                      placeholder="Enter club name"
                      className="border border-gray-300 rounded-lg px-4 py-3 text-base"
                    />
                  </View>

                  <View className="mb-5">
                    <Text className="text-sm font-medium text-gray-900 mb-3">What position do you hold?</Text>
                    <View className="flex-row flex-wrap gap-3">
                      {['President', 'Co-president', 'Officer', 'Member'].map((pos) => (
                        <TouchableOpacity
                          key={pos}
                          onPress={() => setCurrentItem({ ...currentItem, position: pos })}
                          className={`px-4 py-2 rounded-lg border ${currentItem.position === pos
                            ? 'bg-gray-100 border-gray-400'
                            : 'bg-white border-gray-300'
                            }`}
                        >
                          <Text className="text-sm font-medium text-gray-900">{pos}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>

                  <View className="mb-5">
                    <Text className="text-sm font-medium text-gray-900 mb-2">How long have you attended?</Text>
                    <View className="border border-gray-300 rounded-lg overflow-hidden bg-white">
                      <Picker selectedValue={duration} onValueChange={(value) => setDuration(value)}>
                        <Picker.Item label="Select how long you have attended" value="" />
                        <Picker.Item label="Less than 6 Months" value="< 6 Months" />
                        <Picker.Item label="6 - 12 Months" value="6 - 12 Months" />
                        <Picker.Item label="1 - 2 Years" value="1 - 2 Years" />
                        <Picker.Item label="More than 2 Years" value="2+ Years" />
                      </Picker>
                    </View>
                  </View>

                  <View className="mb-5">
                    <View className="flex-row justify-between items-center mb-3">
                      <Text className="text-sm font-medium text-gray-900">How many hours each week?</Text>
                      <View className="bg-gray-100 rounded-lg px-3 py-2 min-w-[60px]">
                        <Text className="text-center font-semibold text-gray-900">
                          {currentItem.hours_each_week || 0}
                        </Text>
                      </View>
                    </View>
                    <Slider
                      value={currentItem.hours_each_week || 0}
                      onValueChange={(value) => {
                        const val = Array.isArray(value) ? value[0] : value;
                        setCurrentItem({ ...currentItem, hours_each_week: Math.round(val) });
                      }}
                      minimumValue={0}
                      maximumValue={30}
                      step={1}
                      minimumTrackTintColor="#ea580c"
                      maximumTrackTintColor="#d1d5db"
                      thumbTintColor="#ea580c"
                      trackStyle={{ height: 6, borderRadius: 3 }}
                      thumbStyle={{ width: 20, height: 20, borderRadius: 10 }}
                    />
                    <View className="flex-row justify-between mt-2">
                      <Text className="text-xs text-gray-500">0</Text>
                      <Text className="text-xs text-gray-500">30</Text>
                    </View>
                  </View>

                  <View className="mb-4">
                    <Text className="text-sm font-medium text-gray-900 mb-2">Total hours of the weeks (optional)</Text>
                    <TextInput
                      value={currentItem.total_hours?.toString() || ''}
                      onChangeText={(text) =>
                        setCurrentItem({
                          ...currentItem,
                          total_hours: text ? parseInt(text) : undefined,
                        })
                      }
                      placeholder="0"
                      keyboardType="numeric"
                      className="border border-gray-300 rounded-lg px-4 py-2 text-base"
                    />
                  </View>
                </ScrollView>

                {/* Footer */}
                <View style={{ padding: 16, borderTopWidth: 1, borderTopColor: '#e5e7eb', gap: 12 }}>
                  <TouchableOpacity
                    onPress={() => handleSaveItem('club')}
                    disabled={isClubSaving}
                    className={`w-full py-3 rounded-lg flex-row items-center justify-center ${isClubSaving ? 'bg-orange-400' : 'bg-orange-500'}`}
                  >
                    {isClubSaving && <ActivityIndicator size="small" color="white" style={{ marginRight: 8 }} />}
                    <Text className="text-white font-semibold text-center text-base">
                      {isClubSaving ? 'Saving...' : 'Save club'}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => closeModal('club')}
                    disabled={isClubSaving}
                    className="w-full border border-gray-300 py-3 rounded-lg bg-white"
                  >
                    <Text className="text-gray-700 font-semibold text-center text-base">Cancel</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </Modal>

          {/* Competition Modal */}
          <Modal
            visible={showCompetitionModal}
            animationType="slide"
            transparent={true}
            onRequestClose={() => closeModal('competition')}
          >
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.5)' }}>
              <View style={{ backgroundColor: 'white', borderRadius: 12, width: '90%', maxWidth: 500, maxHeight: '90%' }}>
                {/* Header */}
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: '#e5e7eb' }}>
                  <Text className="text-xl font-semibold text-gray-900">Add competition</Text>
                  <TouchableOpacity onPress={() => closeModal('competition')}>
                    <FeatherIcon name="x" size={24} color="#6b7280" />
                  </TouchableOpacity>
                </View>

                {/* Body */}
                <ScrollView style={{ padding: 16 }}>
                  {/* Name of Competition */}
                  <View className="mb-5">
                    <Text className="text-sm font-medium text-gray-900 mb-2">Name of Competition</Text>
                    <TextInput
                      value={currentItem.name}
                      onChangeText={(text) => setCurrentItem({ ...currentItem, name: text })}
                      placeholder="Enter competition name"
                      className="border border-gray-300 rounded-lg px-4 py-3 text-base"
                    />
                  </View>

                  {/* Organization */}
                  <View className="mb-5">
                    <Text className="text-sm font-medium text-gray-900 mb-2">Name of Organization</Text>
                    <TextInput
                      value={currentItem.organization || ''}
                      onChangeText={(text) => setCurrentItem({ ...currentItem, organization: text })}
                      placeholder="Enter name of organization"
                      className="border border-gray-300 rounded-lg px-4 py-3 text-base"
                    />
                  </View>

                  {/* Level */}
                  <View className="mb-5">
                    <Text className="text-sm font-medium text-gray-900 mb-2">At what level did this competition take place?</Text>
                    <View className="border border-gray-300 rounded-lg overflow-hidden bg-white">
                      <Picker selectedValue={competitionLevel} onValueChange={(value) => setCompetitionLevel(value)}>
                        <Picker.Item label="Select level" value="" />
                        <Picker.Item label="Local" value="local" />
                        <Picker.Item label="State" value="state" />
                        <Picker.Item label="National" value="national" />
                        <Picker.Item label="International" value="international" />
                      </Picker>
                    </View>
                  </View>

                  {/* Did you win? */}
                  <View className="mb-5">
                    <Text className="text-sm font-medium text-gray-900 mb-2">Did you win or have a placement in this competition?</Text>
                    <View className="flex-row gap-3">
                      <TouchableOpacity
                        onPress={() => {
                          setCompetitionWonStatus('Yes');
                          // Keep existing competition_won value
                        }}
                        className={`flex-1 px-4 py-3 rounded-lg border ${competitionWonStatus === 'Yes'
                          ? 'bg-gray-100 border-gray-400'
                          : 'bg-white border-gray-300'
                          }`}
                      >
                        <Text className="text-sm font-medium text-gray-900 text-center">Yes</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => {
                          setCompetitionWonStatus('No');
                          // Clear competition_won when selecting "No"
                          setCurrentItem({ ...currentItem, competition_won: '' });
                        }}
                        className={`flex-1 px-4 py-3 rounded-lg border ${competitionWonStatus === 'No'
                          ? 'bg-gray-100 border-gray-400'
                          : 'bg-white border-gray-300'
                          }`}
                      >
                        <Text className="text-sm font-medium text-gray-900 text-center">No</Text>
                      </TouchableOpacity>
                    </View>
                  </View>

                  {/* Placement / Result (Conditional) */}
                  {competitionWonStatus === 'Yes' && (
                    <View className="mb-5">
                      <Text className="text-sm font-medium text-gray-900 mb-2">Placement / Result</Text>
                      <TextInput
                        value={currentItem.competition_won || ''}
                        onChangeText={(text) => setCurrentItem({ ...currentItem, competition_won: text })}
                        placeholder="e.g., Won, 1st place, 2nd place"
                        className="border border-gray-300 rounded-lg px-4 py-3 text-base"
                      />
                    </View>
                  )}
                </ScrollView>

                {/* Footer */}
                <View style={{ padding: 16, borderTopWidth: 1, borderTopColor: '#e5e7eb', gap: 12 }}>
                  <TouchableOpacity
                    onPress={() => handleSaveItem('competition')}
                    disabled={isCompetitionSaving}
                    className={`w-full py-3 rounded-lg flex-row items-center justify-center ${isCompetitionSaving ? 'bg-orange-400' : 'bg-orange-500'}`}
                  >
                    {isCompetitionSaving && <ActivityIndicator size="small" color="white" style={{ marginRight: 8 }} />}
                    <Text className="text-white font-semibold text-center text-base">
                      {isCompetitionSaving ? 'Saving...' : 'Add Competition'}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => closeModal('competition')}
                    disabled={isCompetitionSaving}
                    className="w-full border border-gray-300 py-3 rounded-lg bg-white"
                  >
                    <Text className="text-gray-700 font-semibold text-center text-base">Cancel</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </Modal>

          {/* Internship Modal */}
          <Modal
            visible={showInternshipModal}
            animationType="slide"
            transparent={true}
            onRequestClose={() => closeModal('internship')}
          >
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.5)' }}>
              <View style={{ backgroundColor: 'white', borderRadius: 12, width: '90%', maxWidth: 500, maxHeight: '90%' }}>
                {/* Header */}
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: '#e5e7eb' }}>
                  <Text className="text-xl font-semibold text-gray-900">Add internship</Text>
                  <TouchableOpacity onPress={() => closeModal('internship')}>
                    <FeatherIcon name="x" size={24} color="#6b7280" />
                  </TouchableOpacity>
                </View>

                {/* Body */}
                <ScrollView style={{ padding: 16 }}>
                  {/* Name of Organization */}
                  <View className="mb-5">
                    <Text className="text-sm font-medium text-gray-900 mb-2">Name of Organization</Text>
                    <TextInput
                      value={currentItem.name}
                      onChangeText={(text) => setCurrentItem({ ...currentItem, name: text })}
                      placeholder="Enter organization name"
                      className="border border-gray-300 rounded-lg px-4 py-3 text-base"
                    />
                  </View>

                  {/* Position/Role */}
                  <View className="mb-5">
                    <Text className="text-sm font-medium text-gray-900 mb-2">What was your role/position?</Text>
                    <TextInput
                      value={currentItem.role || ''}
                      onChangeText={(text) => setCurrentItem({ ...currentItem, role: text })}
                      placeholder="Enter your position"
                      className="border border-gray-300 rounded-lg px-4 py-3 text-base"
                    />
                  </View>

                  {/* Experience */}
                  <View className="mb-5">
                    <Text className="text-sm font-medium text-gray-900 mb-2">Tell us about your experience</Text>
                    <TextInput
                      value={currentItem.story || ''}
                      onChangeText={(text) => setCurrentItem({ ...currentItem, story: text })}
                      placeholder="Tell us about your experience"
                      className="border border-gray-300 rounded-lg px-4 py-3 text-base"
                      multiline={true}
                      numberOfLines={5}
                      textAlignVertical="top"
                    />
                  </View>
                </ScrollView>

                {/* Footer */}
                <View style={{ padding: 16, borderTopWidth: 1, borderTopColor: '#e5e7eb', gap: 12 }}>
                  <TouchableOpacity
                    onPress={() => handleSaveItem('internship')}
                    disabled={isInternshipSaving}
                    className={`w-full py-3 rounded-lg flex-row items-center justify-center ${isInternshipSaving ? 'bg-orange-400' : 'bg-orange-500'}`}
                  >
                    {isInternshipSaving && <ActivityIndicator size="small" color="white" style={{ marginRight: 8 }} />}
                    <Text className="text-white font-semibold text-center text-base">
                      {isInternshipSaving ? 'Saving...' : 'Add Internship'}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => closeModal('internship')}
                    disabled={isInternshipSaving}
                    className="w-full border border-gray-300 py-3 rounded-lg bg-white"
                  >
                    <Text className="text-gray-700 font-semibold text-center text-base">Cancel</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </Modal>

          {/* Community Service Modal */}
          <Modal
            visible={showServiceModal}
            animationType="slide"
            transparent={true}
            onRequestClose={() => closeModal('service')}
          >
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.5)' }}>
              <View style={{ backgroundColor: 'white', borderRadius: 12, width: '90%', maxWidth: 500, maxHeight: '90%' }}>
                {/* Header */}
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: '#e5e7eb' }}>
                  <Text className="text-xl font-semibold text-gray-900">Add community service</Text>
                  <TouchableOpacity onPress={() => closeModal('service')}>
                    <FeatherIcon name="x" size={24} color="#6b7280" />
                  </TouchableOpacity>
                </View>

                {/* Body */}
                <ScrollView style={{ padding: 16 }}>
                  {/* Title */}
                  <View className="mb-5">
                    <Text className="text-sm font-medium text-gray-900 mb-2">Title of community service</Text>
                    <TextInput
                      value={currentItem.name}
                      onChangeText={(text) => setCurrentItem({ ...currentItem, name: text })}
                      placeholder="Enter title of community service"
                      className="border border-gray-300 rounded-lg px-4 py-3 text-base"
                    />
                  </View>

                  {/* Organization */}
                  <View className="mb-5">
                    <Text className="text-sm font-medium text-gray-900 mb-2">Organization</Text>
                    <TextInput
                      value={currentItem.organization || ''}
                      onChangeText={(text) => setCurrentItem({ ...currentItem, organization: text })}
                      placeholder="Enter organization name"
                      className="border border-gray-300 rounded-lg px-4 py-3 text-base"
                    />
                  </View>

                  {/* Hours per Week */}
                  <View className="mb-5">
                    <View className="flex-row justify-between items-center mb-3">
                      <Text className="text-sm font-medium text-gray-900">How many hours each week?</Text>
                      <View className="bg-gray-100 rounded-lg px-3 py-2 min-w-[60px]">
                        <Text className="text-center font-semibold text-gray-900">
                          {serviceHours}
                        </Text>
                      </View>
                    </View>
                    <Slider
                      value={serviceHours}
                      onValueChange={(value) => {
                        const val = Array.isArray(value) ? value[0] : value;
                        setServiceHours(Math.round(val));
                      }}
                      minimumValue={0}
                      maximumValue={30}
                      step={1}
                      minimumTrackTintColor="#ea580c"
                      maximumTrackTintColor="#d1d5db"
                      thumbTintColor="#ea580c"
                      trackStyle={{ height: 6, borderRadius: 3 }}
                      thumbStyle={{ width: 20, height: 20, borderRadius: 10 }}
                    />
                    <View className="flex-row justify-between mt-2">
                      <Text className="text-xs text-gray-500">0</Text>
                      <Text className="text-xs text-gray-500">30</Text>
                    </View>
                  </View>

                  {/* Total Hours (Optional) */}
                  <View className="mb-4">
                    <Text className="text-sm font-medium text-gray-900 mb-2">Total hours (optional)</Text>
                    <TextInput
                      value={currentItem.total_hours?.toString() || ''}
                      onChangeText={(text) =>
                        setCurrentItem({
                          ...currentItem,
                          total_hours: text ? parseInt(text) : undefined,
                        })
                      }
                      placeholder="0"
                      keyboardType="numeric"
                      className="border border-gray-300 rounded-lg px-4 py-2 text-base"
                    />
                    <Text className="text-xs text-gray-500 mt-2">
                      Specify either weekly hours or total hours (or both)
                    </Text>
                  </View>

                </ScrollView>

                {/* Footer */}
                <View style={{ padding: 16, borderTopWidth: 1, borderTopColor: '#e5e7eb', gap: 12 }}>
                  <TouchableOpacity
                    onPress={() => handleSaveItem('service')}
                    disabled={isServiceSaving}
                    className={`w-full py-3 rounded-lg flex-row items-center justify-center ${isServiceSaving ? 'bg-orange-400' : 'bg-orange-500'}`}
                  >
                    {isServiceSaving && <ActivityIndicator size="small" color="white" style={{ marginRight: 8 }} />}
                    <Text className="text-white font-semibold text-center text-base">
                      {isServiceSaving ? 'Saving...' : 'Add Community Service'}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => closeModal('service')}
                    disabled={isServiceSaving}
                    className="w-full border border-gray-300 py-3 rounded-lg bg-white"
                  >
                    <Text className="text-gray-700 font-semibold text-center text-base">Cancel</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </Modal>

          {/* Sport Modal */}
          <Modal
            visible={showSportModal}
            animationType="slide"
            transparent={true}
            onRequestClose={() => closeModal('sport')}
          >
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.5)' }}>
              <View style={{ backgroundColor: 'white', borderRadius: 12, width: '90%', maxWidth: 500, maxHeight: '85%' }}>
                {/* Header */}
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: '#e5e7eb' }}>
                  <Text className="text-xl font-semibold text-gray-900">Add sport</Text>
                  <TouchableOpacity onPress={() => closeModal('sport')}>
                    <FeatherIcon name="x" size={24} color="#6b7280" />
                  </TouchableOpacity>
                </View>

                {/* Body */}
                <ScrollView ref={sportScrollRef} style={{ padding: 16 }}>
                  <View className="mb-5">
                    <Text className="text-sm font-medium text-gray-900 mb-2">What sport do you play?</Text>
                    <TextInput
                      value={currentItem.name}
                      onChangeText={(text) => setCurrentItem({ ...currentItem, name: text })}
                      placeholder="Enter sport"
                      className="border border-gray-300 rounded-lg px-4 py-3 text-base"
                    />
                  </View>

                  <View className="mb-5">
                    <Text className="text-sm font-medium text-gray-900 mb-3">What level do you play at?</Text>
                    <View className="flex-row items-center gap-6">
                      <View className="flex-row items-center">
                        <TouchableOpacity
                          onPress={() => setCurrentItem({ ...currentItem, where: 'Varsity' })}
                          className="w-5 h-5 rounded-full border-2 border-gray-400 items-center justify-center"
                        >
                          {currentItem.where === 'Varsity' && (
                            <View className="w-3 h-3 rounded-full bg-gray-600" />
                          )}
                        </TouchableOpacity>
                        <Text className="ml-2 text-sm text-gray-700">Varsity</Text>
                      </View>
                      <View className="flex-row items-center">
                        <TouchableOpacity
                          onPress={() => setCurrentItem({ ...currentItem, where: 'Junior Varsity' })}
                          className="w-5 h-5 rounded-full border-2 border-gray-400 items-center justify-center"
                        >
                          {currentItem.where === 'Junior Varsity' && (
                            <View className="w-3 h-3 rounded-full bg-gray-600" />
                          )}
                        </TouchableOpacity>
                        <Text className="ml-2 text-sm text-gray-700">Junior Varsity</Text>
                      </View>
                      <View className="flex-row items-center">
                        <TouchableOpacity
                          onPress={() => setCurrentItem({ ...currentItem, where: 'Other' })}
                          className="w-5 h-5 rounded-full border-2 border-gray-400 items-center justify-center"
                        >
                          {currentItem.where === 'Other' && (
                            <View className="w-3 h-3 rounded-full bg-gray-600" />
                          )}
                        </TouchableOpacity>
                        <Text className="ml-2 text-sm text-gray-700">Other</Text>
                      </View>
                    </View>
                  </View>

                  <View className="mb-5">
                    <Text className="text-sm font-medium text-gray-900 mb-3">What position do you hold?</Text>
                    <View className="flex-row gap-3">
                      <TouchableOpacity
                        onPress={() => setCurrentItem({ ...currentItem, position: 'Captain' })}
                        className={`flex-1 px-4 py-2 rounded-lg border ${currentItem.position === 'Captain'
                          ? 'bg-gray-100 border-gray-400'
                          : 'bg-white border-gray-300'
                          }`}
                      >
                        <Text className="text-sm font-medium text-gray-900 text-center">Captain</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => setCurrentItem({ ...currentItem, position: 'Co-captain' })}
                        className={`flex-1 px-4 py-2 rounded-lg border ${currentItem.position === 'Co-captain'
                          ? 'bg-gray-100 border-gray-400'
                          : 'bg-white border-gray-300'
                          }`}
                      >
                        <Text className="text-sm font-medium text-gray-900 text-center">Co-captain</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => setCurrentItem({ ...currentItem, position: 'Member' })}
                        className={`flex-1 px-4 py-2 rounded-lg border ${currentItem.position === 'Member'
                          ? 'bg-gray-100 border-gray-400'
                          : 'bg-white border-gray-300'
                          }`}
                      >
                        <Text className="text-sm font-medium text-gray-900 text-center">Member</Text>
                      </TouchableOpacity>
                    </View>
                  </View>

                  <View className="mb-4">
                    <Text className="text-sm font-medium text-gray-900 mb-2">How many years have you played?</Text>
                    <View className="border border-gray-300 rounded-lg overflow-hidden bg-white">
                      <Picker selectedValue={currentItem.years || ''} onValueChange={(value) => setCurrentItem({ ...currentItem, years: value })}>
                        <Picker.Item label="Select how long you have played" value="" />
                        <Picker.Item label="< 1 Year" value="< 1 Year" />
                        <Picker.Item label="1 - 2 Years" value="1 - 2 Years" />
                        <Picker.Item label="2 - 3 Years" value="2 - 3 Years" />
                        <Picker.Item label="3+ Years" value="3+ Years" />
                      </Picker>
                    </View>
                  </View>
                </ScrollView>

                {/* Footer */}
                <View style={{ padding: 16, borderTopWidth: 1, borderTopColor: '#e5e7eb', gap: 12 }}>
                  <TouchableOpacity
                    onPress={() => handleSaveItem('sport')}
                    disabled={isSportSaving}
                    className={`w-full py-3 rounded-lg flex-row items-center justify-center ${isSportSaving ? 'bg-orange-400' : 'bg-orange-500'}`}
                  >
                    {isSportSaving && <ActivityIndicator size="small" color="white" style={{ marginRight: 8 }} />}
                    <Text className="text-white font-semibold text-center text-base">
                      {isSportSaving ? 'Saving...' : 'Save sport'}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => closeModal('sport')}
                    disabled={isSportSaving}
                    className="w-full border border-gray-300 py-3 rounded-lg bg-white"
                  >
                    <Text className="text-gray-700 font-semibold text-center text-base">Cancel</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </Modal>
        </>
      );
    }
);

ExtracurricularStep.displayName = 'ExtracurricularStep';

export default ExtracurricularStep;
