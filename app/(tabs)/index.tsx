import React, { useState } from 'react';
import {
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useMomentumStore } from '@/store/useMomentumStore';
import { Period, ScheduleBlock } from '@/types';

export default function TodayScreen() {
  const router = useRouter();
  const {
    userName,
    theme,
    energy,
    habits,
    schedule,
    completeBlock,
    skipBlock,
    rebuildSchedule,
    addHabit,
  } = useMomentumStore();

  const [microTarget, setMicroTarget] = useState<ScheduleBlock | null>(null);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [newHabitName, setNewHabitName] = useState('');
  const [newHabitPeriod, setNewHabitPeriod] = useState<Period>('morning');
  const [newHabitDuration, setNewHabitDuration] = useState('20');

  const isDark = theme === 'dark';
  const c = {
    bg: isDark ? '#0C0C14' : '#FAFAFA',
    card: isDark ? '#16161F' : '#FFFFFF',
    subtle: isDark ? '#1E1E2A' : '#F5F5F5',
    text: isDark ? '#F5F5FA' : '#1A1A2E',
    sub: isDark ? '#B8B8CC' : '#4A4A68',
    muted: isDark ? '#6E6E7E' : '#8E8E9E',
    border: isDark ? '#252536' : '#F0F0F4',
  };

  const completedCount = schedule.filter((b) => b.completed).length;
  const totalCount = schedule.length;

  function handleStartDay() {
    const nextBlock = schedule.find((b) => !b.completed && !b.skipped);
    if (!nextBlock) {
      Alert.alert('🎉 يوم مكتمل', 'أنهيت جميع مهامك اليوم وحافظت على سلسلتك!');
      return;
    }
    Alert.alert('🚀 انطلق الآن', `أول مهمة مقترحة: ${nextBlock.emoji} ${nextBlock.name} (${nextBlock.time})`);
  }

  function handleCreateHabit() {
    if (!newHabitName.trim()) return;
    addHabit({
      name: newHabitName.trim(),
      emoji: newHabitPeriod === 'morning' ? '🌅' : newHabitPeriod === 'afternoon' ? '⚡' : '🌙',
      category: 'custom',
      preferred_time: newHabitPeriod,
      duration_minutes: Math.max(5, Number(newHabitDuration) || 20),
      micro_version: 'دقيقة واحدة فقط من التركيز',
      energy_cost: newHabitPeriod === 'morning' ? 'high' : 'medium',
    });
    setNewHabitName('');
    setAddModalOpen(false);
  }

  const periodLabels: Record<Period, string> = {
    morning: '☀️ صباحك',
    afternoon: '🌤️ ظهرك',
    evening: '🌙 مساءك',
  };

  return (
    <View style={[styles.root, { backgroundColor: c.bg }]}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.greeting, { color: c.text }]}>☀️ أهلاً، {userName}</Text>
            <Text style={[styles.energyLabel, { color: c.sub }]}>
              طاقتك الصباحية:{' '}
              <Text style={{ color: '#00D4AA', fontWeight: '800' }}>{energy.morning}%</Text>
              {' • '}الإنجاز {completedCount}/{totalCount}
            </Text>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity
              onPress={() => setAddModalOpen(true)}
              style={[styles.iconBtn, { backgroundColor: c.card }]}
              accessibilityLabel="إضافة عادة"
            >
              <Text style={{ fontSize: 19, color: '#0066FF', fontWeight: '800' }}>＋</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => router.push('/coach')}
              style={[styles.iconBtn, { backgroundColor: c.card }]}
              accessibilityLabel="المدرب الذكي"
            >
              <Text style={{ fontSize: 20 }}>🤖</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => router.push('/profile')}
              style={[styles.iconBtn, { backgroundColor: c.card }]}
              accessibilityLabel="الإعدادات"
            >
              <Text style={{ fontSize: 20 }}>⚙️</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Energy Periods */}
        {(['morning', 'afternoon', 'evening'] as Period[]).map((period) => {
          const blocks = schedule.filter((b) => b.period === period);
          if (blocks.length === 0) return null;
          const periodEnergy = energy[period];
          const barColor = periodEnergy >= 70 ? '#00D4AA' : periodEnergy >= 45 ? '#FFB800' : '#FF3B30';

          return (
            <View key={period} style={[styles.periodCard, { backgroundColor: c.card }]}>
              <View style={styles.periodHeader}>
                <Text style={[styles.periodTitle, { color: c.text }]}>{periodLabels[period]}</Text>
                <View style={[styles.energyTrack, { backgroundColor: c.subtle }]}>
                  <View style={[styles.energyBar, { width: `${periodEnergy}%`, backgroundColor: barColor }]} />
                </View>
                <Text style={[styles.periodEnergy, { color: barColor }]}>{periodEnergy}%</Text>
              </View>

              {blocks.map((block) => {
                const habit = habits.find((h) => h.id === block.habit_id);
                return (
                  <View
                    key={block.id}
                    style={[
                      styles.habitRow,
                      { borderBottomColor: c.border },
                      block.completed && styles.habitDone,
                    ]}
                  >
                    <TouchableOpacity
                      style={styles.habitLeft}
                      onPress={() => !block.completed && completeBlock(block.id, false)}
                    >
                      <Text style={styles.habitEmoji}>{block.emoji}</Text>
                      <View style={{ flex: 1 }}>
                        <Text
                          style={[
                            styles.habitName,
                            { color: block.completed ? c.muted : c.text },
                            block.completed && styles.habitNameDone,
                          ]}
                        >
                          {block.name}
                        </Text>
                        <Text style={[styles.habitMeta, { color: c.muted }]}>
                          {block.time} • {block.is_micro ? '1 د (مخففة)' : `${block.duration} د`}
                          {habit ? ` • 🔥 ${habit.current_streak}` : ''}
                        </Text>
                        {block.adjusted_reason ? (
                          <Text style={{ fontSize: 11, color: '#0066FF', marginTop: 2 }}>
                            {block.adjusted_reason}
                          </Text>
                        ) : null}
                      </View>
                    </TouchableOpacity>

                    <View style={styles.habitActions}>
                      {block.completed ? (
                        <Text style={styles.doneBadge}>
                          {block.is_micro ? '🔄 مخففة' : '✅ تم'}
                        </Text>
                      ) : block.skipped ? (
                        <Text style={{ fontSize: 13, fontWeight: '700', color: '#FF3B30' }}>⏭️ متخطاة</Text>
                      ) : (
                        <>
                          <TouchableOpacity
                            onPress={() => completeBlock(block.id, false)}
                            style={[styles.actionBtn, { backgroundColor: c.subtle }]}
                          >
                            <Text style={{ fontSize: 17 }}>✅</Text>
                          </TouchableOpacity>
                          <TouchableOpacity
                            onPress={() => setMicroTarget(block)}
                            style={[styles.actionBtn, { backgroundColor: c.subtle }]}
                          >
                            <Text style={{ fontSize: 17 }}>⏭️</Text>
                          </TouchableOpacity>
                        </>
                      )}
                    </View>
                  </View>
                );
              })}
            </View>
          );
        })}

        {/* Bottom CTAs */}
        <View style={styles.ctaContainer}>
          <TouchableOpacity style={styles.ctaPrimary} onPress={handleStartDay}>
            <Text style={styles.ctaText}>🎯 ابدأ يومي</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.ctaSecondary, { backgroundColor: c.card }]}
            onPress={() => {
              rebuildSchedule(true);
              Alert.alert('🔄 تعديل ذكي', 'تمت إعادة توزيع المهام لتناسب منحنى طاقتك وتقويمك.');
            }}
          >
            <Text style={styles.ctaTextSecondary}>🔄 عدّل بالذكاء</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Micro-Habit Modal */}
      <Modal visible={Boolean(microTarget)} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { backgroundColor: c.card }]}>
            <Text style={[styles.modalTitle, { color: c.text }]}>🔄 هل تريد نسخة مخففة؟</Text>
            <Text style={{ color: c.sub, fontSize: 14, lineHeight: 22, marginBottom: 14 }}>
              لا تكسر سلسلتك اليوم! يمكنك تنفيذ النسخة السريعة من{' '}
              <Text style={{ fontWeight: '700', color: c.text }}>{microTarget?.name}</Text>:{'\n'}
              <Text style={{ color: '#00D4AA', fontWeight: '700' }}>
                “{microTarget?.micro_version}”
              </Text>
            </Text>
            <View style={{ gap: 10 }}>
              <TouchableOpacity
                style={styles.ctaPrimary}
                onPress={async () => {
                  if (microTarget) await completeBlock(microTarget.id, true);
                  setMicroTarget(null);
                }}
              >
                <Text style={styles.ctaText}>✅ نفّذ النسخة المخففة (دقيقة)</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.ctaSecondary, { borderColor: '#FF3B30', backgroundColor: 'transparent' }]}
                onPress={async () => {
                  if (microTarget) await skipBlock(microTarget.id);
                  setMicroTarget(null);
                }}
              >
                <Text style={{ color: '#FF3B30', fontWeight: '700', fontSize: 15 }}>تخطي اليوم</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setMicroTarget(null)} style={{ paddingVertical: 8, alignItems: 'center' }}>
                <Text style={{ color: c.muted, fontWeight: '600' }}>إلغاء</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Add Habit Modal */}
      <Modal visible={addModalOpen} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { backgroundColor: c.card }]}>
            <Text style={[styles.modalTitle, { color: c.text }]}>＋ إضافة عادة جديدة</Text>
            <TextInput
              value={newHabitName}
              onChangeText={setNewHabitName}
              placeholder="مثال: مراجعة الكود 20 دقيقة"
              placeholderTextColor={c.muted}
              style={[styles.input, { backgroundColor: c.subtle, color: c.text }]}
            />
            <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
              {(['morning', 'afternoon', 'evening'] as Period[]).map((p) => (
                <TouchableOpacity
                  key={p}
                  onPress={() => setNewHabitPeriod(p)}
                  style={[
                    styles.pillChoice,
                    { backgroundColor: newHabitPeriod === p ? '#0066FF' : c.subtle },
                  ]}
                >
                  <Text style={{ color: newHabitPeriod === p ? '#FFF' : c.sub, fontWeight: '700', fontSize: 13 }}>
                    {p === 'morning' ? 'صباح' : p === 'afternoon' ? 'ظهر' : 'مساء'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <TextInput
              value={newHabitDuration}
              onChangeText={setNewHabitDuration}
              keyboardType="numeric"
              placeholder="المدة بالدقائق"
              placeholderTextColor={c.muted}
              style={[styles.input, { backgroundColor: c.subtle, color: c.text }]}
            />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TouchableOpacity style={styles.ctaPrimary} onPress={handleCreateHabit}>
                <Text style={styles.ctaText}>حفظ العادة</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.ctaSecondary, { backgroundColor: c.subtle, borderColor: 'transparent' }]}
                onPress={() => setAddModalOpen(false)}
              >
                <Text style={{ color: c.sub, fontWeight: '700' }}>إغلاق</Text>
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
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, gap: 12 },
  greeting: { fontSize: 22, fontWeight: '800', marginBottom: 4 },
  energyLabel: { fontSize: 13 },
  headerActions: { flexDirection: 'row', gap: 8 },
  iconBtn: {
    width: 42,
    height: 42,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  periodCard: {
    borderRadius: 22,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  periodHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  periodTitle: { fontSize: 15, fontWeight: '800', width: 78 },
  energyTrack: { flex: 1, height: 8, borderRadius: 99, overflow: 'hidden' },
  energyBar: { height: '100%', borderRadius: 99 },
  periodEnergy: { fontSize: 13, fontWeight: '800', width: 42, textAlign: 'right' },
  habitRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 11,
    borderBottomWidth: 1,
    gap: 8,
  },
  habitDone: { opacity: 0.7 },
  habitLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  habitEmoji: { fontSize: 24 },
  habitName: { fontSize: 15, fontWeight: '700' },
  habitNameDone: { textDecorationLine: 'line-through' },
  habitMeta: { fontSize: 12, marginTop: 2 },
  habitActions: { flexDirection: 'row', gap: 8 },
  actionBtn: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  doneBadge: { fontSize: 13, fontWeight: '800', color: '#00D4AA' },
  ctaContainer: { flexDirection: 'row', gap: 12, marginTop: 12 },
  ctaPrimary: {
    flex: 1,
    backgroundColor: '#0066FF',
    paddingVertical: 15,
    borderRadius: 16,
    alignItems: 'center',
  },
  ctaSecondary: {
    flex: 1,
    borderWidth: 2,
    borderColor: '#0066FF',
    paddingVertical: 15,
    borderRadius: 16,
    alignItems: 'center',
  },
  ctaText: { color: '#FFF', fontSize: 15, fontWeight: '800' },
  ctaTextSecondary: { color: '#0066FF', fontSize: 15, fontWeight: '800' },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(12,12,20,0.65)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: { borderRadius: 24, padding: 20 },
  modalTitle: { fontSize: 18, fontWeight: '800', marginBottom: 10 },
  input: { borderRadius: 14, padding: 13, fontSize: 15, marginBottom: 12 },
  pillChoice: { flex: 1, paddingVertical: 10, borderRadius: 12, alignItems: 'center' },
});
