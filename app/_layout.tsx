import React, { useEffect } from 'react';
import { I18nManager, Platform } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useMomentumStore } from '@/store/useMomentumStore';

export default function RootLayout() {
  const theme = useMomentumStore((s) => s.theme);

  useEffect(() => {
    if (Platform.OS !== 'web' && !I18nManager.isRTL) {
      I18nManager.allowRTL(true);
      I18nManager.forceRTL(true);
    }
  }, []);

  const isDark = theme === 'dark';

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: isDark ? '#0C0C14' : '#FAFAFA' },
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="coach"
          options={{
            presentation: 'modal',
            headerShown: true,
            title: '🤖 المدرب الذكي',
            headerStyle: { backgroundColor: isDark ? '#16161F' : '#FFFFFF' },
            headerTintColor: isDark ? '#F5F5FA' : '#1A1A2E',
          }}
        />
        <Stack.Screen
          name="profile"
          options={{
            presentation: 'modal',
            headerShown: true,
            title: '⚙️ الإعدادات والطاقة',
            headerStyle: { backgroundColor: isDark ? '#16161F' : '#FFFFFF' },
            headerTintColor: isDark ? '#F5F5FA' : '#1A1A2E',
          }}
        />
      </Stack>
    </>
  );
}
