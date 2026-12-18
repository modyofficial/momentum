import React, { useState } from 'react';
import { Modal, ScrollView, Share, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useMomentumStore } from '@/store/useMomentumStore';

export default function ChallengesScreen() {
  const { theme, challenges, joinChallenge, schedule, userName, energy } = useMomentumStore();
  const [winModal, setWinModal] = useState(false);

  const isDark = theme === 'dark';
  const c = {
    bg: isDark ? '#0C0C14' : '#FAFAFA',
    card: isDark ? '#16161F' : '#FFFFFF',
    subtle: isDark ? '#1E1E2A' : '#F5F5F5',
    text: isDark ? '#F5F5FA' : '#1A1A2E',
    sub: isDark ? '#B8B8CC' : '#4A4A68',
  };

  const doneCount = schedule.filter((b) => b.completed).length;

  async function shareVictory() {
    await Share.share({
      message: `🏆 انتصار اليوم على Momentum!\nأنجزت ${doneCount}/${schedule.length} من عاداتي اليومية بطاقة ${energy.morning}%.\n— ${userName}`,
    });
  }

  return (
    <View style={[styles.root, { backgroundColor: c.bg }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View>
            <Text style={[styles.title, { color: c.text }]}>🏆 تحديات 21 يوم</Text>
            <Text style={{ color: c.sub, fontSize: 13 }}>تقدم حقيقي + لوحة متصدرين مباشرة</Text>
          </View>
          <TouchableOpacity style={styles.winBtn} onPress={() => setWinModal(true)}>
            <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 13 }}>✨ شارك انتصارك</Text>
          </TouchableOpacity>
        </View>

        {challenges.map((ch) => {
          const sorted = [...ch.participants].sort((a, b) => b.daysCompleted - a.daysCompleted);
          return (
            <View key={ch.id} style={[styles.card, { backgroundColor: c.card }]}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <Text style={[styles.cardTitle, { color: c.text }]}>{ch.title}</Text>
                {ch.joined ? (
                  <Text style={styles.joinedBadge}>مشترك ✓</Text>
                ) : (
                  <TouchableOpacity style={styles.joinBtn} onPress={() => joinChallenge(ch.id)}>
                    <Text style={{ color: '#FFF', fontWeight: '700', fontSize: 12 }}>انضم</Text>
                  </TouchableOpacity>
                )}
              </View>
              <Text style={{ color: c.sub, fontSize: 13, marginTop: 6, marginBottom: 14 }}>{ch.description}</Text>

              <View style={{ gap: 8 }}>
                {sorted.map((p, idx) => (
                  <View
                    key={p.id}
                    style={[
                      styles.leaderRow,
                      { backgroundColor: p.isSelf ? 'rgba(0,102,255,0.12)' : c.subtle },
                    ]}
                  >
                    <Text style={{ fontWeight: '800', color: c.text, width: 28 }}>#{idx + 1}</Text>
                    <Text style={{ flex: 1, fontWeight: '700', color: c.text }}>{p.displayName}</Text>
                    <Text style={{ fontWeight: '700', color: '#00D4AA' }}>
                      {p.daysCompleted}/{ch.daysTotal} يوم • 🔥 {p.streak}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          );
        })}
      </ScrollView>

      {/* Victory Share Card Preview */}
      <Modal visible={winModal} transparent animationType="fade">
        <View style={styles.backdrop}>
          <View style={styles.victoryCard}>
            <Text style={{ color: '#00D4AA', fontWeight: '800', fontSize: 13, letterSpacing: 1 }}>MOMENTUM VICTORY</Text>
            <Text style={{ color: '#FFF', fontSize: 26, fontWeight: '900', marginTop: 10 }}>
              🎉 {doneCount} / {schedule.length} مهام اليوم
            </Text>
            <Text style={{ color: '#B8B8CC', marginTop: 8, fontSize: 14 }}>
              طاقة اليوم {energy.morning}% • مستمر في تحدي 21 يوم — {userName}
            </Text>
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 22 }}>
              <TouchableOpacity style={[styles.joinBtn, { flex: 1, paddingVertical: 13 }]} onPress={shareVictory}>
                <Text style={{ color: '#FFF', fontWeight: '800', textAlign: 'center' }}>مشاركة الانتصار ↗</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.joinBtn, { backgroundColor: '#252536', paddingVertical: 13, paddingHorizontal: 18 }]}
                onPress={() => setWinModal(false)}
              >
                <Text style={{ color: '#FFF', fontWeight: '700' }}>إغلاق</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { padding: 16, paddingTop: 52, paddingBottom: 40 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 },
  title: { fontSize: 22, fontWeight: '800' },
  winBtn: { backgroundColor: '#0066FF', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 14 },
  card: { borderRadius: 22, padding: 16, marginBottom: 16, elevation: 2 },
  cardTitle: { fontSize: 16, fontWeight: '800', flex: 1 },
  joinedBadge: { color: '#00D4AA', fontWeight: '800', fontSize: 13 },
  joinBtn: { backgroundColor: '#0066FF', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 12 },
  leaderRow: { flexDirection: 'row', alignItems: 'center', padding: 11, borderRadius: 14 },
  backdrop: { flex: 1, backgroundColor: 'rgba(12,12,20,0.72)', justifyContent: 'center', padding: 20 },
  victoryCard: {
    borderRadius: 24,
    padding: 24,
    backgroundColor: '#16161F',
    borderWidth: 1,
    borderColor: '#0066FF',
  },
});
