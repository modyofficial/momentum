import React from 'react';
import { Tabs } from 'expo-router';
import { Text } from 'react-native';
import { useMomentumStore } from '@/store/useMomentumStore';

export default function TabsLayout() {
  const theme = useMomentumStore((s) => s.theme);
  const isDark = theme === 'dark';

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#0066FF',
        tabBarInactiveTintColor: isDark ? '#6E6E7E' : '#8E8E9E',
        tabBarStyle: {
          backgroundColor: isDark ? '#16161F' : '#FFFFFF',
          borderTopColor: isDark ? '#1E1E2A' : '#ECECF2',
          height: 64,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarLabelStyle: { fontSize: 12, fontWeight: '700' },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'اليوم',
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 20, color }}>☀️</Text>,
        }}
      />
      <Tabs.Screen
        name="challenges"
        options={{
          title: 'التحديات',
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 20, color }}>🏆</Text>,
        }}
      />
      <Tabs.Screen
        name="buddy"
        options={{
          title: 'الزميل',
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 20, color }}>🤝</Text>,
        }}
      />
    </Tabs>
  );
}
