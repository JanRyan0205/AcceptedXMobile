/**
 * ProjectStep - Enhanced version matching AcceptedX website
 * Handles projects and research with auto-save
 */

import React, { useState, forwardRef, useImperativeHandle, useEffect, useCallback } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, ScrollView, ActivityIndicator } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { useAuth } from '@/contexts/AuthProvider';
import { useStudentResponse, useCreateProject, useUpdateProject, useDeleteProject } from '@/hooks/useFormQueries';
import type { StepRef } from '../../types/score.types';

interface ProjectStepProps {
  onNext?: () => void;
  onPrevious?: () => void;
  clearErrorMessage?: () => void;
  errorMessage?: string;
  setErrorMessage?: (message: string) => void;
  isSubmitting?: boolean;
  onSavingStatusChange?: (status: 'saving' | 'saved' | 'idle' | 'waiting') => void;
}

interface ProjectItem {
  _id?: string;
  type?: string; // 'research' or 'project'
  project_type?: string; // For projects: specific type like "Science Project", "Art Project", etc.
  problem?: string;
  describe?: string;
  important_to_you?: string;
  published_in_status?: boolean;
  published_in?: string; // Publication venue/journal name
  publication_role?: string; // "Self Published" or "Co Author"
  publication_prestige?: string; // Prestige level for self-published research
  presented_status?: boolean;
  presented_level?: string;
  coauthor_seat?: string;
  isNewItem?: boolean;
}

const PROJECT_TYPES = [
  'Research Project',
  'Passion Project',
  'Scientific Research',
  'Engineering Project',
  'Social Impact Project',
  'Technology Project',
  'Arts Project',
  'Other',
];

const PRESENTATION_LEVELS = [
  'School Level',
  'District Level',
  'State Level',
  'National Level',
  'International Level',
];

const PUBLICATION_PRESTIGE = [
  'Highly prestigious Conference',
  'Prestigious conference',
  'Average',
  'Low',
];

const COAUTHOR_SEATS = [
  '1st seat',
  '2nd seat',
  '3rd seat',
  '4th seat',
  '5th seat',
];

const ProjectStep = forwardRef<StepRef, ProjectStepProps>(
  ({ clearErrorMessage, onSavingStatusChange }, ref) => {
    const { user } = useAuth();
    const { data: studentResponseData, isLoading } = useStudentResponse(user?.userId || user?.id);

    // Initialize mutation hooks
    const createProjectMutation = useCreateProject();
    const updateProjectMutation = useUpdateProject();
    const deleteProjectMutation = useDeleteProject();

    const [projects, setProjects] = useState<ProjectItem[]>([]);
    const [currentProject, setCurrentProject] = useState<ProjectItem>({
      type: '', // 'research' or 'project'
      project_type: '',
      problem: '',
      describe: '',
      important_to_you: '',
      presented_status: false,
      presented_level: '',
      published_in_status: false,
      published_in: '', // Publication venue/journal name
      publication_role: '', // "Self Published" or "Co Author"
      publication_prestige: '',
      coauthor_seat: '',
    });

    const [hasLoadedData, setHasLoadedData] = useState(false);

    // Load existing data
    useEffect(() => {
      if (studentResponseData?.data && !hasLoadedData) {
        const projectData = studentResponseData.data.project || [];
        setProjects(projectData);
        setHasLoadedData(true);
      }
    }, [studentResponseData, hasLoadedData]);

    // Set status to saved after loading
    useEffect(() => {
      if (hasLoadedData) {
        onSavingStatusChange?.('saved');
      }
    }, [hasLoadedData, onSavingStatusChange]);

    const resetForm = () => {
      setCurrentProject({
        type: '',
        project_type: '',
        problem: '',
        describe: '',
        important_to_you: '',
        presented_status: false,
        presented_level: '',
        published_in_status: false,
        published_in: '',
        publication_role: '',
        publication_prestige: '',
        coauthor_seat: '',
      });
    };

    const handleSaveProject = async () => {
      if (!currentProject.type) {
        Alert.alert('Error', 'Please select Research or Project');
        return;
      }

      // Project-specific validation
      if (currentProject.type === 'project' && !currentProject.project_type) {
        Alert.alert('Error', 'Please select a project type');
        return;
      }

      if (!currentProject.describe) {
        Alert.alert('Error', 'Please describe what you did');
        return;
      }

      const previousProjects = projects;

      try {
        const userId = user?.userId || user?.id;
        if (!userId) {
          Alert.alert('Error', 'User ID not found');
          return;
        }

        // Prepare API data - match website format exactly
        const apiData = {
          user_id: userId,
          type: currentProject.type,
          problem: currentProject.problem || '',
          describe: currentProject.describe || '',
          important_to_you: currentProject.important_to_you || '',
          // Research-specific fields
          presented_status: currentProject.type === 'research' && currentProject.presented_status ? 'Yes' : '',
          presented_level: currentProject.type === 'research' ? (currentProject.presented_level || '') : '',
          published_in_status: currentProject.type === 'research' && currentProject.published_in_status ? 'Yes' : '',
          published_in: currentProject.type === 'research' ? (currentProject.published_in || '') : '', // Publication venue/journal name
          publication_role: currentProject.type === 'research' ? (currentProject.publication_role || '') : '', // "Self Published" or "Co Author"
          publication_prestige: currentProject.type === 'research' ? (currentProject.publication_prestige || '') : '',
          coauthor_seat: currentProject.type === 'research' ? (currentProject.coauthor_seat || '') : '',
        };

        // Optimistic update
        const newProject = { ...apiData, isNewItem: true };
        setProjects([...projects, newProject]);

        // Call API mutation
        await createProjectMutation.mutateAsync(apiData);

        resetForm();
        Alert.alert('Success', 'Project added successfully!');
      } catch (error) {
        console.error('Error saving project:', error);
        Alert.alert('Error', 'Failed to save project. Please try again.');

        // Rollback optimistic update on error
        setProjects(previousProjects);
      }
    };

    const removeProject = (index: number) => {
      Alert.alert(
        'Confirm Delete',
        'Are you sure you want to remove this project?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Delete',
            style: 'destructive',
            onPress: async () => {
              const project = projects[index];
              const previousProjects = projects;

              try {
                // Optimistic update
                setProjects(projects.filter((_, i) => i !== index));

                // Only call API if project has an _id (was saved to backend)
                if (project._id) {
                  const userId = user?.userId || user?.id;
                  if (userId) {
                    await deleteProjectMutation.mutateAsync({ id: project._id, user_id: userId });
                  }
                }
              } catch (error) {
                console.error('Error deleting project:', error);
                Alert.alert('Error', 'Failed to delete project. Please try again.');

                // Rollback optimistic update on error
                setProjects(previousProjects);
              }
            },
          },
        ]
      );
    };

    // Validate and submit
    const validateAndSubmit = async (): Promise<boolean | string> => {
      clearErrorMessage?.();

      // If user has filled the current form, save it before proceeding
      if (currentProject.type || currentProject.problem || currentProject.describe) {
        if (!currentProject.type) {
          return 'Please select Research or Project before proceeding.';
        }
        if (currentProject.type === 'project' && !currentProject.project_type) {
          return 'Please select a project type.';
        }
        if (!currentProject.describe) {
          return 'Please describe what you did.';
        }

        // Save the pending project
        try {
          const userId = user?.userId || user?.id;
          if (!userId) {
            return 'User ID not found';
          }

          const apiData = {
            user_id: userId,
            type: currentProject.type,
            project_type: currentProject.project_type || '',
            problem: currentProject.problem || '',
            describe: currentProject.describe || '',
            important_to_you: currentProject.important_to_you || '',
            // Research-specific fields
            presented_status: currentProject.type === 'research' && currentProject.presented_status ? 'Yes' : '',
            presented_level: currentProject.type === 'research' ? (currentProject.presented_level || '') : '',
            published_in_status: currentProject.type === 'research' && currentProject.published_in_status ? 'Yes' : '',
            published_in: currentProject.type === 'research' ? (currentProject.published_in || '') : '',
            publication_role: currentProject.type === 'research' ? (currentProject.publication_role || '') : '',
            publication_prestige: currentProject.type === 'research' ? (currentProject.publication_prestige || '') : '',
            coauthor_seat: currentProject.type === 'research' ? (currentProject.coauthor_seat || '') : '',
          };

          // Add to local state
          const newProject = { ...apiData, isNewItem: true };
          setProjects([...projects, newProject]);

          // Call API
          await createProjectMutation.mutateAsync(apiData);
          resetForm();
        } catch (error: any) {
          console.error('Error saving project during submission:', error);
          return 'Failed to save project. Please try again.';
        }
      }

      return true;
    };

    useImperativeHandle(ref, () => ({
      validateAndSubmit,
    }));

    if (isLoading && !hasLoadedData) {
      return (
        <View className="items-center justify-center py-12">
          <ActivityIndicator size="large" color="#14b8a6" />
          <Text className="mt-4 text-gray-600">Loading your projects...</Text>
        </View>
      );
    }

    return (
      <ScrollView className="flex-1 bg-white">
        {/* Form Section */}
        <View className="mb-6">
          {/* Research vs Project Selection */}
          <View className="mb-6">
            <Text className="text-base font-semibold text-gray-900 mb-3">
              Is this a Research or a Project?
            </Text>
            <View className="flex-row gap-3">
              <TouchableOpacity
                onPress={() =>
                  setCurrentProject({ ...currentProject, type: 'research', project_type: '' })
                }
                className={`flex-1 py-3 px-4 rounded-lg border-2 ${
                  currentProject.type === 'research'
                    ? 'bg-orange-50 border-orange-500'
                    : 'border-gray-300'
                }`}
              >
                <Text
                  className={`text-center font-semibold ${
                    currentProject.type === 'research'
                      ? 'text-orange-500'
                      : 'text-gray-700'
                  }`}
                >
                  Research
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() =>
                  setCurrentProject({ ...currentProject, type: 'project' })
                }
                className={`flex-1 py-3 px-4 rounded-lg border-2 ${
                  currentProject.type === 'project'
                    ? 'bg-orange-50 border-orange-500'
                    : 'border-gray-300'
                }`}
              >
                <Text
                  className={`text-center font-semibold ${
                    currentProject.type === 'project'
                      ? 'text-orange-500'
                      : 'text-gray-700'
                  }`}
                >
                  Project
                </Text>
              </TouchableOpacity>
            </View>
          </View>

        {/* Project Type - only for Project */}
        {currentProject.type === 'project' && (
          <View className="mb-6">
            <Text className="text-sm font-semibold text-gray-900 mb-2">
              What type of project did you do?
            </Text>
            <View className="border border-gray-300 rounded-lg bg-white">
              <Picker
                selectedValue={currentProject.project_type}
                onValueChange={(value) =>
                  setCurrentProject({ ...currentProject, project_type: value })
                }
              >
                <Picker.Item label="Add project type" value="" />
                {PROJECT_TYPES.map((type) => (
                  <Picker.Item key={type} label={type} value={type} />
                ))}
              </Picker>
            </View>
          </View>
        )}

        {/* Problem to solve */}
        <View className="mb-6">
          <Text className="text-sm font-semibold text-gray-900 mb-2">
            Problem to solve
          </Text>
          <TextInput
            value={currentProject.problem}
            onChangeText={(text) =>
              setCurrentProject({ ...currentProject, problem: text })
            }
            placeholder="Enter your response"
            multiline
            numberOfLines={3}
            className="border border-gray-300 rounded-lg px-4 py-3 text-base"
          />
        </View>

        {/* Describe what you did */}
        <View className="mb-6">
          <Text className="text-sm font-semibold text-gray-900 mb-2">
            Describe what you did
          </Text>
          <TextInput
            value={currentProject.describe}
            onChangeText={(text) =>
              setCurrentProject({ ...currentProject, describe: text })
            }
            placeholder="Enter your response"
            multiline
            numberOfLines={3}
            className="border border-gray-300 rounded-lg px-4 py-3 text-base"
          />
        </View>

        {/* How did this positively impact people? */}
        <View className="mb-6">
          <Text className="text-sm font-semibold text-gray-900 mb-2">
            How did this positively impact people?
          </Text>
          <TextInput
            value={currentProject.important_to_you}
            onChangeText={(text) =>
              setCurrentProject({ ...currentProject, important_to_you: text })
            }
            placeholder="Enter your response"
            multiline
            numberOfLines={3}
            className="border border-gray-300 rounded-lg px-4 py-3 text-base"
          />
        </View>

        {/* Research-only fields */}
        {currentProject.type === 'research' && (
          <>
            {/* Presentation Status */}
            <View className="mb-6">
              <Text className="text-sm font-semibold text-gray-900 mb-3">
                Have you presented your work at a research fair, symposium, or a significant academic competition?
              </Text>
              <View className="flex-row gap-3">
                <TouchableOpacity
                  onPress={() =>
                    setCurrentProject({ ...currentProject, presented_status: true })
                  }
                  className={`flex-1 py-2 px-4 rounded-lg border ${
                    currentProject.presented_status
                      ? 'bg-orange-50 border-orange-500'
                      : 'border-gray-300'
                  }`}
                >
                  <Text
                    className={`text-center font-semibold ${
                      currentProject.presented_status ? 'text-orange-500' : 'text-gray-700'
                    }`}
                  >
                    Yes
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() =>
                    setCurrentProject({ ...currentProject, presented_status: false, presented_level: '' })
                  }
                  className={`flex-1 py-2 px-4 rounded-lg border ${
                    !currentProject.presented_status
                      ? 'bg-orange-50 border-orange-500'
                      : 'border-gray-300'
                  }`}
                >
                  <Text
                    className={`text-center font-semibold ${
                      !currentProject.presented_status ? 'text-orange-500' : 'text-gray-700'
                    }`}
                  >
                    No
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Presentation Level - only if presented */}
            {currentProject.presented_status && (
              <View className="mb-6">
                <Text className="text-sm font-semibold text-gray-900 mb-2">
                  Presentation level
                </Text>
                <View className="border border-gray-300 rounded-lg bg-white">
                  <Picker
                    selectedValue={currentProject.presented_level}
                    onValueChange={(value) =>
                      setCurrentProject({ ...currentProject, presented_level: value })
                    }
                  >
                    <Picker.Item label="Select level" value="" />
                    {PRESENTATION_LEVELS.map((level) => (
                      <Picker.Item key={level} label={level} value={level} />
                    ))}
                  </Picker>
                </View>
              </View>
            )}

            {/* Published Status */}
            <View className="mb-6">
              <Text className="text-sm font-semibold text-gray-900 mb-3">
                Have you published this research?
              </Text>
              <View className="flex-row gap-3">
                <TouchableOpacity
                  onPress={() =>
                    setCurrentProject({ ...currentProject, published_in_status: true })
                  }
                  className={`flex-1 py-2 px-4 rounded-lg border ${
                    currentProject.published_in_status
                      ? 'bg-orange-50 border-orange-500'
                      : 'border-gray-300'
                  }`}
                >
                  <Text
                    className={`text-center font-semibold ${
                      currentProject.published_in_status ? 'text-orange-500' : 'text-gray-700'
                    }`}
                  >
                    Yes
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() =>
                    setCurrentProject({
                      ...currentProject,
                      published_in_status: false,
                      published_in: '',
                      coauthor_seat: ''
                    })
                  }
                  className={`flex-1 py-2 px-4 rounded-lg border ${
                    !currentProject.published_in_status
                      ? 'bg-orange-50 border-orange-500'
                      : 'border-gray-300'
                  }`}
                >
                  <Text
                    className={`text-center font-semibold ${
                      !currentProject.published_in_status ? 'text-orange-500' : 'text-gray-700'
                    }`}
                  >
                    No
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Publication Role - only if published */}
            {currentProject.published_in_status && (
              <>
                <View className="mb-6">
                  <Text className="text-sm font-semibold text-gray-900 mb-3">
                    Have you self-published this research, or are you listed as a co-author on it?
                  </Text>
                  <View className="flex-row gap-3">
                    <TouchableOpacity
                      onPress={() =>
                        setCurrentProject({ ...currentProject, publication_role: 'Self Published', coauthor_seat: '' })
                      }
                      className={`flex-1 py-2 px-4 rounded-lg border ${
                        currentProject.publication_role === 'Self Published'
                          ? 'bg-orange-50 border-orange-500'
                          : 'border-gray-300'
                      }`}
                    >
                      <Text
                        className={`text-center font-semibold ${
                          currentProject.publication_role === 'Self Published' ? 'text-orange-500' : 'text-gray-700'
                        }`}
                      >
                        Self Published
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={() =>
                        setCurrentProject({ ...currentProject, publication_role: 'Co Author' })
                      }
                      className={`flex-1 py-2 px-4 rounded-lg border ${
                        currentProject.publication_role === 'Co Author'
                          ? 'bg-orange-50 border-orange-500'
                          : 'border-gray-300'
                      }`}
                    >
                      <Text
                        className={`text-center font-semibold ${
                          currentProject.publication_role === 'Co Author' ? 'text-orange-500' : 'text-gray-700'
                        }`}
                      >
                        Co Author
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Publication Prestige - only if Self Published selected */}
                {currentProject.publication_role === 'Self Published' && (
                  <View className="mb-6">
                    <Text className="text-sm font-semibold text-gray-900 mb-2">
                      Publication prestige
                    </Text>
                    <View className="border border-gray-300 rounded-lg bg-white">
                      <Picker
                        selectedValue={currentProject.publication_prestige}
                        onValueChange={(value) =>
                          setCurrentProject({ ...currentProject, publication_prestige: value })
                        }
                      >
                        <Picker.Item label="Select prestige level" value="" />
                        {PUBLICATION_PRESTIGE.map((prestige) => (
                          <Picker.Item key={prestige} label={prestige} value={prestige} />
                        ))}
                      </Picker>
                    </View>
                  </View>
                )}

                {/* Co-author Seat - only if Co Author selected */}
                {currentProject.publication_role === 'Co Author' && (
                  <View className="mb-6">
                    <Text className="text-sm font-semibold text-gray-900 mb-2">
                      Co-author seat
                    </Text>
                    <View className="border border-gray-300 rounded-lg bg-white">
                      <Picker
                        selectedValue={currentProject.coauthor_seat}
                        onValueChange={(value) =>
                          setCurrentProject({ ...currentProject, coauthor_seat: value })
                        }
                      >
                        <Picker.Item label="Select seat" value="" />
                        {COAUTHOR_SEATS.map((seat) => (
                          <Picker.Item key={seat} label={seat} value={seat} />
                        ))}
                      </Picker>
                    </View>
                  </View>
                )}
              </>
            )}
          </>
        )}
        </View>

        {/* Save/Cancel Buttons */}
        {currentProject.type && (
          <View className="flex-row gap-3 mb-6">
            <TouchableOpacity
              onPress={() => resetForm()}
              className="flex-1 py-3 px-4 rounded-lg border border-gray-300 items-center justify-center"
            >
              <Text className="text-gray-700 font-semibold">Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => handleSaveProject()}
              className="flex-1 py-3 px-4 rounded-lg bg-orange-500 items-center justify-center flex-row gap-2"
            >
              <Text className="text-white font-semibold">Save Changes</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* List of added projects - shown below form */}
        {projects.length > 0 && (
          <View className="mb-6">
            <Text className="text-base font-semibold text-gray-900 mb-3">Added Projects:</Text>
            {projects.map((project, index) => (
              <View
                key={index}
                className="bg-gray-50 p-4 rounded-lg mb-3 border border-gray-200"
              >
                <View className="flex-row justify-between items-start">
                  <View className="flex-1">
                    <Text className="text-base font-semibold text-gray-900">
                      {project.type === 'research' ? 'Research' : 'Project'}
                      {project.project_type ? ` - ${project.project_type}` : ''}
                    </Text>
                    {project.problem && (
                      <Text className="text-sm text-gray-600 mt-2">{project.problem}</Text>
                    )}
                    {project.describe && (
                      <Text className="text-sm text-gray-600 mt-1">{project.describe}</Text>
                    )}
                    {project.important_to_you && (
                      <Text className="text-xs text-gray-500 mt-1">Impact: {project.important_to_you}</Text>
                    )}
                    {project.type === 'research' && (
                      <>
                        {project.presented_status && (
                          <Text className="text-xs text-gray-500 mt-1">Presented: {project.presented_level || 'Yes'}</Text>
                        )}
                        {project.publication_role && (
                          <Text className="text-xs text-gray-500 mt-1">Published as: {project.publication_role}</Text>
                        )}
                        {project.publication_role === 'Self Published' && project.publication_prestige && (
                          <Text className="text-xs text-gray-500 mt-1">Prestige: {project.publication_prestige}</Text>
                        )}
                        {project.publication_role === 'Co Author' && project.coauthor_seat && (
                          <Text className="text-xs text-gray-500 mt-1">Co-author seat: {project.coauthor_seat}</Text>
                        )}
                      </>
                    )}
                  </View>
                  <TouchableOpacity
                    onPress={() => removeProject(index)}
                    className="ml-3 p-2"
                  >
                    <Text className="text-red-500 font-bold text-lg">×</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    );
  }
);

ProjectStep.displayName = 'ProjectStep';

export default ProjectStep;
