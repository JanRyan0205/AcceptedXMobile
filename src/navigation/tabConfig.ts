/**
 * Tab Navigation Configuration
 *
 * This file contains ALL tab configuration in one place.
 * Edit this file to add/remove/modify tabs.
 */

export const TAB_SCREENS = [
  {
    name: "home",
    title: "Home",
    icon: "Home" as const,
  },
  {
    name: "calendar",
    title: "Calendar",
    icon: "CalendarFold" as const,
  },
  {
    name: "library",
    title: "Library",
    icon: "Library" as const,
  },
  {
    name: "profile",
    title: "Profile",
    icon: "Home" as const, // Change this to your desired icon
  },
] as const;

export const TAB_CONFIG = {
  screenOptions: {
    headerShown: false,
    tabBarShowLabel: true,
    tabBarActiveTintColor: "#f97316", // orange-500
    tabBarInactiveTintColor: "#94a3b8", // slate-400
    tabBarStyle: {
      backgroundColor: "#ffffff",
      borderTopWidth: 1,
      borderTopColor: "#e2e8f0",
      height: 60,
      paddingBottom: 8,
      paddingTop: 8,
    },
    tabBarLabelStyle: {
      fontSize: 12,
      fontWeight: "500" as "500",
    },
  },
};
