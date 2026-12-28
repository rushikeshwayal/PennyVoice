import { SymbolView } from 'expo-symbols';
import { Tabs } from 'expo-router';

import { theme, typography } from '@/src/theme';

const tabIcons = {
  index: { ios: 'house.fill', android: 'home', web: 'home' },
  activity: { ios: 'list.bullet', android: 'receipt-long', web: 'receipt-long' },
  insights: { ios: 'chart.bar.fill', android: 'bar-chart', web: 'bar-chart' },
  settings: { ios: 'gearshape.fill', android: 'settings', web: 'settings' },
} as const;

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.brand,
        tabBarInactiveTintColor: theme.colors.tabInactive,
        tabBarLabelStyle: {
          fontSize: typography.size.xs,
          fontWeight: typography.weight.medium,
        },
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
          borderTopWidth: 1,
          elevation: 0,
          shadowOpacity: 0,
          height: 64,
          paddingTop: 7,
          paddingBottom: 7,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => <SymbolView name={tabIcons.index} tintColor={color} size={21} />,
        }}
      />
      <Tabs.Screen
        name="activity"
        options={{
          title: 'Activity',
          tabBarIcon: ({ color }) => <SymbolView name={tabIcons.activity} tintColor={color} size={21} />,
        }}
      />
      <Tabs.Screen
        name="insights"
        options={{
          title: 'Insights',
          tabBarIcon: ({ color }) => <SymbolView name={tabIcons.insights} tintColor={color} size={21} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          tabBarIcon: ({ color }) => <SymbolView name={tabIcons.settings} tintColor={color} size={21} />,
        }}
      />
    </Tabs>
  );
}
