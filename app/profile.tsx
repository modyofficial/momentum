import React, { useState } from 'react';
import { Alert, ScrollView, Share, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { isSupabaseConfigured } from '@/lib/supabase';
import { useMomentumStore } from '@/store/useMomentumStore';

export default function ProfileScreen() {
  const {
    userName,
    theme,
    setTheme,
    appLockEnabled,
    toggleAppLock,
    sleepHours,
    hrvScore,
    updateHealthInputs,
    exportAllDataJson,
    resetAllData,
  } = useMomentumStore();

  const [exportedPreview, setExportedPreview] = useState(false);

  const isDark = theme === 'dark';
  const c = {
    bg: isDark ? '#0C0C14' : '#FAFAFA',
    card: isDark ? '#16161F' : '#FFFFFF',
    subtle: isDark ? '#1E1E2A' : '#F5F5F5',
    text: isDark ? '#F5F5FA' : '#1A1A2E',
    sub: isDark ? '#B8B8CC' : '#4A4A68',
  };

  async function handleExport() {
    const json = exportAllDataJson();
    setExportedPreview(true);
    await Share.share({ message: json });
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: c.bg }} contentContainerStyle={styles.content}>
      <View style={[styles.card, { backgroundColor: c.card }]}>
        <Text style={[styles.title, { color: c.text }]}>👤 {userName}</Text>
        <Text style={{ color: isSupabaseConfigured ? '#00D4AA' : '#FFB800', fontWeight: '700', marginTop: 4 }}>
          {isSupabaseConfigured ? '● متصل بـ Supabase Cloud' : '● وضع المعاينة المحلي (أضف .env.local للمزامنة)'}
        </Text>
      </View>

      {/* Theme & Security */}
      <View style={[styles.card, { backgroundColor: c.card }]}>
        <Text style={[styles.secTitle, { color: c.text }]}>المظهر والأمان</Text>
        <View style={styles.row}>
          <Text style={{ color: c.text, fontWeight: '600' }}>الوضع الداكن (Dark Mode)</Text>
          <Switch value={isDark} onValueChange={(v) => setTheme(v ? 'dark' : 'light')} />
        </View>
        <View style={styles.row}>
          <Text style={{ color: c.text, fontWeight: '600' }}>قفل التطبيق (FaceID / PIN)</Text>
          <Switch value={appLockEnabled} onValueChange={toggleAppLock} />
        </View>
      </View>

      {/* Energy Calibration */}
      <View style={[styles.card, { backgroundColor: c.card }]}>
        <Text style={[styles.secTitle, { color: c.text }]}>⚡ معايرة محرك الطاقة</Text>
        <Text style={{ color: c.sub, fontSize: 13, marginBottom: 12 }}>
          جرّب تأثير ساعات النوم و HRV على جدول اليوم تلقائياً:
        </Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TouchableOpacity
            style={[styles.presetBtn, { backgroundColor: c.subtle }]}
            onPress={() => updateHealthInputs(5.5, 44)}
          >
            <Text style={{ color: '#FFB800', fontWeight: '700', fontSize: 12 }}>نوم قليل (5.5 س)</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.presetBtn, { backgroundColor: c.subtle }]}
            onPress={() => updateHealthInputs(7.5, 68)}
          >
            <Text style={{ color: '#00D4AA', fontWeight: '700', fontSize: 12 }}>طبيعي (7.5 س)</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.presetBtn, { backgroundColor: c.subtle }]}
            onPress={() => updateHealthInputs(8.5, 84)}
          >
            <Text style={{ color: '#0066FF', fontWeight: '700', fontSize: 12 }}>طاقة قصوى (8.5 س)</Text>
          </TouchableOpacity>
        </View>
        <Text style={{ color: c.sub, fontSize: 12, marginTop: 10 }}>
          القراءة الحالية: {sleepHours} ساعات نوم • HRV {hrvScore}
        </Text>
      </View>

      {/* Privacy & Data Ownership (GDPR) */}
      <View style={[styles.card, { backgroundColor: c.card }]}>
        <Text style={[styles.secTitle, { color: c.text }]}>🔐 بياناتك ملكك</Text>
        <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#0066FF' }]} onPress={handleExport}>
          <Text style={{ color: '#FFF', fontWeight: '800' }}>📤 تصدير كل بياناتي (JSON)</Text>
        </TouchableOpacity>
        {exportedPreview ? (
          <Text style={{ color: '#00D4AA', fontSize: 12, marginTop: 6 }}>✓ تم تجهيز ملف التصدير</Text>
        ) : null}
        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: '#FF3B30', marginTop: 10 }]}
          onPress={() =>
            Alert.alert('إعادة ضبط البيانات', 'هل تريد مسح التقدم وإعادة العادات الافتراضية؟', [
              { text: 'إلغاء', style: 'cancel' },
              { text: 'نعم، أعد الضبط', style: 'destructive', onPress: resetAllData },
            ])
          }
        >
          <Text style={{ color: '#FF3B30', fontWeight: '800' }}>🗑️ مسح وإعادة ضبط البيانات</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 14, paddingBottom: 40 },
  card: { borderRadius: 22, padding: 16, elevation: 2 },
  title: { fontSize: 20, fontWeight: '800' },
  secTitle: { fontSize: 16, fontWeight: '800', marginBottom: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8 },
  presetBtn: { flex: 1, paddingVertical: 10, paddingHorizontal: 6, borderRadius: 12, alignItems: 'center' },
  actionBtn: { paddingVertical: 14, borderRadius: 14, alignItems: 'center' },
});
