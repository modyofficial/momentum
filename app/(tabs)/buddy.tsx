import React from 'react';
import { ScrollView, Share, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useMomentumStore } from '@/store/useMomentumStore';

export default function BuddyScreen() {
  const { theme, buddy, toggleBuddyDoneSimulate, regenerateInviteCode } = useMomentumStore();
  const isDark = theme === 'dark';
  const c = {
    bg: isDark ? '#0C0C14' : '#FAFAFA',
    card: isDark ? '#16161F' : '#FFFFFF',
    subtle: isDark ? '#1E1E2A' : '#F5F5F5',
    text: isDark ? '#F5F5FA' : '#1A1A2E',
    sub: isDark ? '#B8B8CC' : '#4A4A68',
  };

  const inviteUrl = `momentum://buddy/${buddy.inviteCode}`;

  async function shareInvite() {
    await Share.share({
      message: `انضم معي كزميل مساءلة على Momentum (تظهر حالة الإنجاز ✅/❌ فقط بدون تفاصيل خاصة):\n${inviteUrl}`,
    });
  }

  return (
    <View style={[styles.root, { backgroundColor: c.bg }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.title, { color: c.text }]}>🤝 زميل المساءلة</Text>
        <Text style={{ color: c.sub, fontSize: 13, marginBottom: 18 }}>
          خصوصية كاملة: يرى كل منكما حالة اليوم (✅ أو ❌) فقط — بدون أسماء العادات أو أوقاتها.
        </Text>

        <View style={[styles.card, { backgroundColor: c.card }]}>
          <View style={styles.statusGrid}>
            <View style={[styles.statusBox, { backgroundColor: c.subtle }]}>
              <Text style={{ fontSize: 34 }}>{buddy.ownerDoneToday ? '✅' : '❌'}</Text>
              <Text style={{ color: c.text, fontWeight: '800', marginTop: 8 }}>حالتك اليوم</Text>
              <Text style={{ color: c.sub, fontSize: 12 }}>
                {buddy.ownerDoneToday ? 'أنجزت اليوم' : 'في انتظار الإنجاز'}
              </Text>
            </View>
            <View style={[styles.statusBox, { backgroundColor: c.subtle }]}>
              <Text style={{ fontSize: 34 }}>{buddy.buddyDoneToday ? '✅' : '❌'}</Text>
              <Text style={{ color: c.text, fontWeight: '800', marginTop: 8 }}>{buddy.buddyName}</Text>
              <Text style={{ color: '#00D4AA', fontSize: 12, fontWeight: '700' }}>
                🔥 سلسلة {buddy.buddyStreak} يوم
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.secondaryBtn, { borderColor: '#0066FF', marginTop: 14 }]}
            onPress={toggleBuddyDoneSimulate}
          >
            <Text style={{ color: '#0066FF', fontWeight: '700' }}>🔄 محاكاة تحديث حالة الزميل</Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.card, { backgroundColor: c.card }]}>
          <Text style={{ color: c.text, fontWeight: '800', fontSize: 16, marginBottom: 8 }}>🔗 رابط الدعوة المباشر</Text>
          <View style={[styles.linkBox, { backgroundColor: c.subtle }]}>
            <Text style={{ color: '#0066FF', fontWeight: '700' }}>{inviteUrl}</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
            <TouchableOpacity style={[styles.primaryBtn, { flex: 1 }]} onPress={shareInvite}>
              <Text style={{ color: '#FFF', fontWeight: '800' }}>مشاركة الرابط ↗</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.secondaryBtn, { paddingHorizontal: 14, borderColor: c.sub }]}
              onPress={regenerateInviteCode}
            >
              <Text style={{ color: c.sub, fontWeight: '700' }}>تحديث الكود</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { padding: 16, paddingTop: 52, paddingBottom: 40 },
  title: { fontSize: 22, fontWeight: '800', marginBottom: 6 },
  card: { borderRadius: 22, padding: 16, marginBottom: 16, elevation: 2 },
  statusGrid: { flexDirection: 'row', gap: 12 },
  statusBox: { flex: 1, borderRadius: 18, padding: 16, alignItems: 'center' },
  linkBox: { padding: 13, borderRadius: 14 },
  primaryBtn: { backgroundColor: '#0066FF', paddingVertical: 14, borderRadius: 14, alignItems: 'center' },
  secondaryBtn: { borderWidth: 1.5, paddingVertical: 12, borderRadius: 14, alignItems: 'center' },
});
