import { Tabs } from "expo-router";
import { TAB_SCREENS, TAB_CONFIG } from "@/routes/tabConfig-core";
import { TabIcon } from "@/components/navigation/TabIcon";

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
      {/* Hide unused tabs */}
      <Tabs.Screen
        name="homev2"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="calendar"
        options={{
          href: null,
        }}
      />
    </Tabs>
  );
}
