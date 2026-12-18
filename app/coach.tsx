import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { askMomentumCoach } from '@/lib/coach';
import { useMomentumStore } from '@/store/useMomentumStore';

export default function CoachScreen() {
  const { theme, energy, sleepHours, schedule, coachMessages, addCoachMessage, rebuildSchedule } =
    useMomentumStore();
  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);

  const isDark = theme === 'dark';
  const c = {
    bg: isDark ? '#0C0C14' : '#FAFAFA',
    card: isDark ? '#16161F' : '#FFFFFF',
    subtle: isDark ? '#1E1E2A' : '#F2F4F8',
    text: isDark ? '#F5F5FA' : '#1A1A2E',
    sub: isDark ? '#B8B8CC' : '#4A4A68',
  };

  async function sendPrompt(textToSend?: string) {
    const msg = (textToSend ?? input).trim();
    if (!msg || thinking) return;
    if (!textToSend) setInput('');

    addCoachMessage({
      id: `u-${Date.now()}`,
      role: 'user',
      content: msg,
      timestamp: new Date().toISOString(),
    });

    setThinking(true);
    const reply = await askMomentumCoach({
      userMessage: msg,
      energy,
      sleepHours,
      schedule,
    });
    addCoachMessage({
      id: `a-${Date.now() + 1}`,
      role: 'assistant',
      content: reply.text,
      timestamp: new Date().toISOString(),
      suggestedReschedule: reply.suggestReschedule,
    });
    setThinking(false);
  }

  return (
    <KeyboardAvoidingView
      style={[styles.root, { backgroundColor: c.bg }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={[styles.contextBar, { backgroundColor: c.card }]}>
        <Text style={{ color: c.sub, fontSize: 12, fontWeight: '700' }}>
          السياق: نوم {sleepHours} س • طاقة الصباح {energy.morning}% • المساء {energy.evening}%
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.chatList}>
        {coachMessages.map((m) => (
          <View
            key={m.id}
            style={[
              styles.bubble,
              m.role === 'user'
                ? styles.userBubble
                : [styles.assistantBubble, { backgroundColor: c.card }],
            ]}
          >
            <Text style={{ color: m.role === 'user' ? '#FFF' : c.text, lineHeight: 22, fontSize: 14 }}>
              {m.content}
            </Text>
            {m.suggestedReschedule ? (
              <TouchableOpacity
                style={styles.applyBtn}
                onPress={() => {
                  rebuildSchedule(true);
                  addCoachMessage({
                    id: `sys-${Date.now()}`,
                    role: 'assistant',
                    content: '✅ تم تعديل جدول اليوم الذكي بنجاح وتقليص الضغط.',
                    timestamp: new Date().toISOString(),
                  });
                }}
              >
                <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 13 }}>🔄 تطبيق التعديل على الجدول</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        ))}
        {thinking ? <Text style={{ color: c.sub, padding: 8 }}>🤖 يفكر في خطتك...</Text> : null}
      </ScrollView>

      <View style={{ paddingHorizontal: 14, paddingBottom: 8, flexDirection: 'row', gap: 8 }}>
        <TouchableOpacity
          style={[styles.quickChip, { backgroundColor: c.card }]}
          onPress={() => sendPrompt('أشعر بتعب اليوم، عدّل لي الجدول')}
        >
          <Text style={{ color: '#0066FF', fontWeight: '700', fontSize: 12 }}>🔄 تعديل ليوم مجهد</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.quickChip, { backgroundColor: c.card }]}
          onPress={() => sendPrompt('ما تحليل طاقتي ونومي اليوم؟')}
        >
          <Text style={{ color: '#00D4AA', fontWeight: '700', fontSize: 12 }}>⚡ تحليل الطاقة</Text>
        </TouchableOpacity>
      </View>

      <View style={[styles.composer, { backgroundColor: c.card }]}>
        <TextInput
          value={input}
          onChangeText={setInput}
          placeholder="اسأل المدرب الذكي..."
          placeholderTextColor={c.sub}
          style={[styles.input, { backgroundColor: c.subtle, color: c.text }]}
        />
        <TouchableOpacity style={styles.sendBtn} onPress={() => sendPrompt()}>
          <Text style={{ color: '#FFF', fontWeight: '800' }}>إرسال</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  contextBar: { paddingHorizontal: 16, paddingVertical: 10 },
  chatList: { padding: 14, gap: 12 },
  bubble: { maxWidth: '86%', borderRadius: 18, padding: 14 },
  userBubble: { alignSelf: 'flex-end', backgroundColor: '#0066FF' },
  assistantBubble: { alignSelf: 'flex-start', elevation: 1 },
  applyBtn: { marginTop: 10, backgroundColor: '#00D4AA', padding: 10, borderRadius: 12, alignItems: 'center' },
  quickChip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 99 },
  composer: { flexDirection: 'row', gap: 10, padding: 12, alignItems: 'center' },
  input: { flex: 1, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 11, fontSize: 15 },
  sendBtn: { backgroundColor: '#0066FF', paddingHorizontal: 18, paddingVertical: 12, borderRadius: 14 },
});
