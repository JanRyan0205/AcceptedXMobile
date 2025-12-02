import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Users, MessageSquare, Heart, GraduationCap, X } from 'lucide-react-native';
import ExtracurricularsTab from './components/tabs/ExtracurricularsTab';
import OutreachTab from './components/tabs/OutreachTab';
import ScholarshipsTab from './components/tabs/ScholarshipsTab';
import SocialValidationTab from './components/tabs/SocialValidationTab';
import { TabValue, LibraryItem, OutreachItem, ScholarshipItem, SocialValidationItem } from './types';
import { LIBRARY_TABS } from './constants';

export default function LibraryScreen() {
  const [activeTab, setActiveTab] = useState<TabValue>('extracurriculars');
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [detailModalVisible, setDetailModalVisible] = useState(false);

  // Handle item press to show detail modal
  const handleItemPress = (item: LibraryItem | OutreachItem | ScholarshipItem | SocialValidationItem) => {
    setSelectedItem(item);
    setDetailModalVisible(true);
  };

  // Render tab icon
  const renderTabIcon = (iconName: string, isActive: boolean) => {
    const color = isActive ? '#14b8a6' : '#9CA3AF';
    const size = 20;

    switch (iconName) {
      case 'Users':
        return <Users size={size} color={color} />;
      case 'MessageSquare':
        return <MessageSquare size={size} color={color} />;
      case 'Heart':
        return <Heart size={size} color={color} />;
      case 'GraduationCap':
        return <GraduationCap size={size} color={color} />;
      default:
        return <Users size={size} color={color} />;
    }
  };

  // Render active tab content
  const renderTabContent = () => {
    switch (activeTab) {
      case 'extracurriculars':
        return <ExtracurricularsTab onItemPress={handleItemPress} />;
      case 'outreach':
        return <OutreachTab onItemPress={handleItemPress} />;
      case 'scholarships':
        return <ScholarshipsTab onItemPress={handleItemPress} />;
      case 'social-validation':
        return <SocialValidationTab onItemPress={handleItemPress} />;
      default:
        return <ExtracurricularsTab onItemPress={handleItemPress} />;
    }
  };

  // Render detail modal content
  const renderDetailContent = () => {
    if (!selectedItem) return null;

    return (
      <ScrollView className="flex-1 bg-white">
        <View className="p-6">
          {/* Title */}
          <Text className="text-2xl font-bold text-gray-900 mb-4">
            {selectedItem.competition || selectedItem.title || selectedItem.name}
          </Text>

          {/* Type/Position Badge */}
          {(selectedItem.type || selectedItem.position) && (
            <View className="bg-teal-100 self-start px-4 py-2 rounded-full mb-4">
              <Text className="text-sm font-semibold text-teal-700">
                {selectedItem.type || selectedItem.position}
              </Text>
            </View>
          )}

          {/* Description */}
          {selectedItem.description && (
            <View className="mb-4">
              <Text className="text-base font-semibold text-gray-900 mb-2">Description</Text>
              <Text className="text-base text-gray-700 leading-6">{selectedItem.description}</Text>
            </View>
          )}

          {/* Institution (Outreach) */}
          {selectedItem.institution && (
            <View className="mb-4">
              <Text className="text-base font-semibold text-gray-900 mb-2">Institution</Text>
              <Text className="text-base text-gray-700">{selectedItem.institution}</Text>
            </View>
          )}

          {/* Department (Outreach) */}
          {selectedItem.department && (
            <View className="mb-4">
              <Text className="text-base font-semibold text-gray-900 mb-2">Department</Text>
              <Text className="text-base text-gray-700">{selectedItem.department}</Text>
            </View>
          )}

          {/* Research Focus (Outreach) */}
          {selectedItem.researchFocus && (
            <View className="mb-4">
              <Text className="text-base font-semibold text-gray-900 mb-2">Research Focus</Text>
              <Text className="text-base text-gray-700">{selectedItem.researchFocus}</Text>
            </View>
          )}

          {/* Location */}
          {selectedItem.location && (
            <View className="mb-4">
              <Text className="text-base font-semibold text-gray-900 mb-2">Location</Text>
              <Text className="text-base text-gray-700">{selectedItem.location}</Text>
            </View>
          )}

          {/* City/State (Library) */}
          {selectedItem.city && Array.isArray(selectedItem.city) && selectedItem.city.length > 0 && (
            <View className="mb-4">
              <Text className="text-base font-semibold text-gray-900 mb-2">Location</Text>
              <Text className="text-base text-gray-700">{selectedItem.city.join(', ')}</Text>
            </View>
          )}

          {/* Level */}
          {selectedItem.level && (
            <View className="mb-4">
              <Text className="text-base font-semibold text-gray-900 mb-2">Level</Text>
              <Text className="text-base text-gray-700">{selectedItem.level}</Text>
            </View>
          )}

          {/* Major */}
          {selectedItem.major && (
            <View className="mb-4">
              <Text className="text-base font-semibold text-gray-900 mb-2">Major</Text>
              <Text className="text-base text-gray-700">{selectedItem.major}</Text>
            </View>
          )}

          {/* Deadline */}
          {selectedItem.deadline && (
            <View className="mb-4">
              <Text className="text-base font-semibold text-gray-900 mb-2">Deadline</Text>
              <Text className="text-base text-gray-700">{selectedItem.deadline}</Text>
            </View>
          )}

          {/* Event Date */}
          {selectedItem.eventDate && (
            <View className="mb-4">
              <Text className="text-base font-semibold text-gray-900 mb-2">Event Date</Text>
              <Text className="text-base text-gray-700">{selectedItem.eventDate}</Text>
            </View>
          )}

          {/* Requirements */}
          {selectedItem.requirements && (
            <View className="mb-4">
              <Text className="text-base font-semibold text-gray-900 mb-2">Requirements</Text>
              <Text className="text-base text-gray-700 leading-6">{selectedItem.requirements}</Text>
            </View>
          )}

          {/* Amount (Scholarship) */}
          {selectedItem.amount && (
            <View className="mb-4">
              <Text className="text-base font-semibold text-gray-900 mb-2">Amount</Text>
              <Text className="text-base text-green-600 font-semibold">{selectedItem.amount}</Text>
            </View>
          )}

          {/* Email (Outreach) */}
          {selectedItem.email && (
            <View className="mb-4">
              <Text className="text-base font-semibold text-gray-900 mb-2">Email</Text>
              <Text className="text-base text-blue-600">{selectedItem.email}</Text>
            </View>
          )}

          {/* Website/URL */}
          {(selectedItem.website || selectedItem.url) && (
            <View className="mb-4">
              <Text className="text-base font-semibold text-gray-900 mb-2">Website</Text>
              <Text className="text-base text-blue-600">{selectedItem.website || selectedItem.url}</Text>
            </View>
          )}

          {/* Organization (Social Validation) */}
          {selectedItem.organization && (
            <View className="mb-4">
              <Text className="text-base font-semibold text-gray-900 mb-2">Organization</Text>
              <Text className="text-base text-gray-700">{selectedItem.organization}</Text>
            </View>
          )}
        </View>
      </ScrollView>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top']}>
      {/* Header */}
      <View className="px-4 py-4 bg-white border-b border-gray-200">
        <Text className="text-2xl font-bold text-gray-900">Library</Text>
        <Text className="text-sm text-gray-600 mt-1">
          Discover opportunities and resources
        </Text>
      </View>

      {/* Tab Navigation */}
      <View className="bg-white border-b border-gray-200">
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          className="px-2"
        >
          {LIBRARY_TABS.map((tab) => {
            const isActive = activeTab === tab.value;
            return (
              <TouchableOpacity
                key={tab.value}
                onPress={() => setActiveTab(tab.value)}
                className={`flex-row items-center px-4 py-3 mx-2 rounded-lg ${
                  isActive ? 'bg-teal-50' : ''
                }`}
              >
                {renderTabIcon(tab.icon, isActive)}
                <Text
                  className={`ml-2 text-sm font-medium ${
                    isActive ? 'text-teal-600' : 'text-gray-600'
                  }`}
                >
                  {tab.label}
                </Text>
                {tab.restricted && (
                  <View className="ml-2 bg-amber-100 px-2 py-0.5 rounded-full">
                    <Text className="text-xs text-amber-700 font-medium">Premium</Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Tab Content */}
      <View className="flex-1">{renderTabContent()}</View>

      {/* Detail Modal */}
      <Modal
        visible={detailModalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setDetailModalVisible(false)}
      >
        <SafeAreaView className="flex-1 bg-white" edges={['top']}>
          {/* Modal Header */}
          <View className="flex-row items-center justify-between px-4 py-3 border-b border-gray-200">
            <Text className="text-lg font-semibold text-gray-900">Details</Text>
            <TouchableOpacity onPress={() => setDetailModalVisible(false)}>
              <X size={24} color="#6B7280" />
            </TouchableOpacity>
          </View>

          {/* Modal Content */}
          {renderDetailContent()}
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}
