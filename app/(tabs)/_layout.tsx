import { Tabs } from "expo-router";
import { TAB_SCREENS, TAB_CONFIG } from "@/navigation/tabConfig";
import { TabIcon } from "@/components/TabIcon";

export default function TabsLayout() {
  return (
    <Tabs screenOptions={TAB_CONFIG.screenOptions}>
      {TAB_SCREENS.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            tabBarIcon: ({ color }) => <TabIcon name={tab.icon} color={color} />,
          }}
        />
      ))}
    </Tabs>
  );
}
