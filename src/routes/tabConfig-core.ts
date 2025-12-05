import type { IconName } from '@/components/navigation/TabIcon';

export const TAB_SCREENS: Array<{ name: string; title: string; icon: IconName }> = [
  {
    name: "home",
    title: "Score",
    icon: "Home" as const,
  },
  {
    name: "library",
    title: "Library",
    icon: "Library" as const,
  },
  {
    name: "profile",
    title: "Profile",
    icon: "User" as const,
  },
] as const;

export const TAB_CONFIG = {
  screenOptions: {
    headerShown: false,
    tabBarShowLabel: true,
    tabBarActiveTintColor: "#f97316", 
    tabBarInactiveTintColor: "#94a3b8", 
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
