// Tab navigation layout — 6 tabs matching the v3 design.

import { Tabs } from 'expo-router';
import { Colors } from '@/constants/theme';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarStyle: {
          backgroundColor: Colors.surface,
          borderTopColor: Colors.border,
          borderTopWidth: 1,
        },
        tabBarActiveTintColor: Colors.accent,
        tabBarInactiveTintColor: Colors.textMuted,
        headerStyle: { backgroundColor: Colors.background },
        headerTintColor: Colors.textPrimary,
        headerTitleStyle: { fontWeight: '600' },
      }}
    >
      <Tabs.Screen name="index"   options={{ title: 'Tasks',    tabBarLabel: 'Tasks' }} />
      <Tabs.Screen name="calendar" options={{ title: 'Calendar', tabBarLabel: 'Calendar' }} />
      <Tabs.Screen name="workout"  options={{ title: 'Workout',  tabBarLabel: 'Workout' }} />
      <Tabs.Screen name="growth"   options={{ title: 'Growth',   tabBarLabel: 'Growth' }} />
      <Tabs.Screen name="buy"      options={{ title: 'Buy',      tabBarLabel: 'Buy' }} />
      <Tabs.Screen name="stats"    options={{ title: 'Stats',    tabBarLabel: 'Stats' }} />
      {/* inbox kept as a hidden route so existing data still loads in the task detail screen */}
      <Tabs.Screen name="inbox" options={{ href: null }} />
    </Tabs>
  );
}
