import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { calculateEnergyScore, generateDailySchedule } from '@/lib/energy-engine';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import {
  BuddyRecord,
  CalendarEvent,
  Challenge,
  CoachMessage,
  EnergyCurve,
  Habit,
  ScheduleBlock,
  ThemeMode,
} from '@/types';

const INITIAL_HABITS: Habit[] = [
  {
    id: 'h-1',
    user_id: 'local-user',
    name: 'عمل عميق بدون تشتيت',
    emoji: '🎯',
    category: 'focus',
    preferred_time: 'morning',
    duration_minutes: 45,
    micro_version: '5 دقائق كتابة أول خطوة فقط',
    energy_cost: 'high',
    current_streak: 9,
    best_streak: 14,
    is_active: true,
  },
  {
    id: 'h-2',
    user_id: 'local-user',
    name: 'تمرين حركة وتمدد',
    emoji: '🏃',
    category: 'health',
    preferred_time: 'afternoon',
    duration_minutes: 25,
    micro_version: '10 تمارين ضغط + تمدد دقيقة واحدة',
    energy_cost: 'medium',
    current_streak: 6,
    best_streak: 12,
    is_active: true,
  },
  {
    id: 'h-3',
    user_id: 'local-user',
    name: 'قراءة وتدوين مسائي',
    emoji: '📖',
    category: 'growth',
    preferred_time: 'evening',
    duration_minutes: 15,
    micro_version: 'قراءة صفحة واحدة قبل النوم',
    energy_cost: 'low',
    current_streak: 12,
    best_streak: 12,
    is_active: true,
  },
];

const INITIAL_EVENTS: CalendarEvent[] = [
  {
    id: 'ev-1',
    title: 'اجتماع فريق التصميم',
    start_time: new Date(new Date().setHours(13, 0, 0, 0)).toISOString(),
    end_time: new Date(new Date().setHours(13, 45, 0, 0)).toISOString(),
  },
];

const INITIAL_CHALLENGES: Challenge[] = [
  {
    id: 'ch-21-focus',
    title: 'تحدي 21 يوم — انطلاقة الصباح',
    description: 'أكمل عادة صباحية واحدة يومياً لمدة 21 يوماً بدون انقطاع (النسخة المخففة مقبولة!).',
    daysTotal: 21,
    joined: true,
    participants: [
      { id: 'p-1', displayName: 'أنت (ميكس)', daysCompleted: 9, streak: 9, isSelf: true },
      { id: 'p-2', displayName: 'سارة م.', daysCompleted: 14, streak: 14 },
      { id: 'p-3', displayName: 'عمر ط.', daysCompleted: 11, streak: 7 },
      { id: 'p-4', displayName: 'نور هـ.', daysCompleted: 6, streak: 6 },
    ],
  },
  {
    id: 'ch-21-health',
    title: 'تحدي 21 يوم — حركة يومية',
    description: 'تراكم 21 يوماً من الحركة اليومية المتوافقة مع منحنى الطاقة.',
    daysTotal: 21,
    joined: false,
    participants: [
      { id: 'p-5', displayName: 'كريم ع.', daysCompleted: 17, streak: 17 },
      { id: 'p-6', displayName: 'ليلى ش.', daysCompleted: 12, streak: 9 },
    ],
  },
];

interface MomentumState {
  userName: string;
  theme: ThemeMode;
  appLockEnabled: boolean;
  sleepHours: number;
  hrvScore: number;
  energy: EnergyCurve;
  habits: Habit[];
  events: CalendarEvent[];
  schedule: ScheduleBlock[];
  buddy: BuddyRecord;
  challenges: Challenge[];
  coachMessages: CoachMessage[];
  smartAdapted: boolean;

  setTheme: (theme: ThemeMode) => void;
  toggleAppLock: () => void;
  updateHealthInputs: (sleepHours: number, hrvScore: number) => void;
  rebuildSchedule: (smartAdapt?: boolean) => void;
  addHabit: (habit: Omit<Habit, 'id' | 'user_id' | 'current_streak' | 'best_streak' | 'is_active'>) => void;
  completeBlock: (blockId: string, isMicro?: boolean) => Promise<void>;
  skipBlock: (blockId: string) => Promise<void>;
  toggleBuddyDoneSimulate: () => void;
  regenerateInviteCode: () => void;
  joinChallenge: (challengeId: string) => void;
  addCoachMessage: (msg: CoachMessage) => void;
  exportAllDataJson: () => string;
  resetAllData: () => void;
}

const defaultEnergy = calculateEnergyScore({ sleepHours: 7.5, hrvScore: 68, streakMomentum: 4 });
const defaultSchedule = generateDailySchedule(INITIAL_HABITS, defaultEnergy, INITIAL_EVENTS, false);

export const useMomentumStore = create<MomentumState>()(
  persist(
    (set, get) => ({
      userName: 'ميكس',
      theme: 'light',
      appLockEnabled: false,
      sleepHours: 7.5,
      hrvScore: 68,
      energy: defaultEnergy,
      habits: INITIAL_HABITS,
      events: INITIAL_EVENTS,
      schedule: defaultSchedule,
      buddy: {
        id: 'b-1',
        buddyName: 'كريم (زميل المساءلة)',
        inviteCode: 'mx-84a9f2',
        ownerDoneToday: false,
        buddyDoneToday: true,
        buddyStreak: 11,
        lastUpdated: new Date().toISOString(),
      },
      challenges: INITIAL_CHALLENGES,
      coachMessages: [
        {
          id: 'm-init',
          role: 'assistant',
          content: '☀️ صباح الخير! جهزت لك جدول اليوم بناءً على نومك (7.5 ساعات) وطاقتك الصباحية. اسألني في أي وقت إذا احتجت تعديل الجدول.',
          timestamp: new Date().toISOString(),
        },
      ],
      smartAdapted: false,

      setTheme: (theme) => set({ theme }),
      toggleAppLock: () => set((s) => ({ appLockEnabled: !s.appLockEnabled })),

      updateHealthInputs: (sleepHours, hrvScore) => {
        const { habits, events, smartAdapted } = get();
        const avgStreak = habits.reduce((acc, h) => acc + h.current_streak, 0) / Math.max(1, habits.length);
        const energy = calculateEnergyScore({ sleepHours, hrvScore, streakMomentum: avgStreak });
        const schedule = generateDailySchedule(habits, energy, events, smartAdapted);
        set({ sleepHours, hrvScore, energy, schedule });
      },

      rebuildSchedule: (smartAdapt = true) => {
        const { habits, energy, events, schedule } = get();
        const doneMap = new Map(schedule.map((b) => [b.habit_id, b]));
        const next = generateDailySchedule(habits, energy, events, smartAdapt).map((b) => {
          const prev = doneMap.get(b.habit_id);
          return prev ? { ...b, completed: prev.completed, is_micro: prev.is_micro, skipped: prev.skipped } : b;
        });
        set({ schedule: next, smartAdapted: smartAdapt });
      },

      addHabit: (input) => {
        const newHabit: Habit = {
          ...input,
          id: `h-${Date.now()}`,
          user_id: 'local-user',
          current_streak: 0,
          best_streak: 0,
          is_active: true,
        };
        const habits = [...get().habits, newHabit];
        const schedule = generateDailySchedule(habits, get().energy, get().events, get().smartAdapted);
        set({ habits, schedule });
      },

      completeBlock: async (blockId, isMicro = false) => {
        const state = get();
        const target = state.schedule.find((b) => b.id === blockId);
        if (!target || target.completed) return;

        const nextSchedule = state.schedule.map((b) =>
          b.id === blockId ? { ...b, completed: true, is_micro: isMicro, skipped: false } : b
        );
        const nextHabits = state.habits.map((h) =>
          h.id === target.habit_id
            ? {
                ...h,
                current_streak: h.current_streak + 1,
                best_streak: Math.max(h.best_streak, h.current_streak + 1),
              }
            : h
        );

        const anyCompleted = nextSchedule.some((b) => b.completed);
        const nextChallenges = state.challenges.map((ch) =>
          ch.joined
            ? {
                ...ch,
                participants: ch.participants.map((p) =>
                  p.isSelf ? { ...p, daysCompleted: p.daysCompleted + 1, streak: p.streak + 1 } : p
                ),
              }
            : ch
        );

        set({
          schedule: nextSchedule,
          habits: nextHabits,
          buddy: { ...state.buddy, ownerDoneToday: anyCompleted, lastUpdated: new Date().toISOString() },
          challenges: nextChallenges,
        });

        if (isSupabaseConfigured) {
          const user = (await supabase.auth.getUser()).data.user;
          if (user) {
            await supabase.from('habit_completions').upsert({
              habit_id: target.habit_id,
              user_id: user.id,
              date: new Date().toISOString().split('T')[0],
              duration_minutes: isMicro ? 1 : target.duration,
              is_micro: isMicro,
              skipped: false,
            });
          }
        }
      },

      skipBlock: async (blockId) => {
        const state = get();
        const target = state.schedule.find((b) => b.id === blockId);
        if (!target) return;

        const nextSchedule = state.schedule.map((b) =>
          b.id === blockId ? { ...b, skipped: true, completed: false } : b
        );
        const nextHabits = state.habits.map((h) =>
          h.id === target.habit_id ? { ...h, current_streak: 0 } : h
        );
        set({ schedule: nextSchedule, habits: nextHabits });
      },

      toggleBuddyDoneSimulate: () =>
        set((s) => ({
          buddy: {
            ...s.buddy,
            buddyDoneToday: !s.buddy.buddyDoneToday,
            lastUpdated: new Date().toISOString(),
          },
        })),

      regenerateInviteCode: () =>
        set((s) => ({
          buddy: {
            ...s.buddy,
            inviteCode: 'mx-' + Math.random().toString(36).slice(2, 8),
          },
        })),

      joinChallenge: (challengeId) =>
        set((s) => ({
          challenges: s.challenges.map((ch) =>
            ch.id === challengeId && !ch.joined
              ? {
                  ...ch,
                  joined: true,
                  participants: [
                    { id: 'p-self', displayName: `أنت (${s.userName})`, daysCompleted: 1, streak: 1, isSelf: true },
                    ...ch.participants,
                  ],
                }
              : ch
          ),
        })),

      addCoachMessage: (msg) =>
        set((s) => ({ coachMessages: [...s.coachMessages, msg] })),

      exportAllDataJson: () => {
        const s = get();
        return JSON.stringify(
          {
            exportedAt: new Date().toISOString(),
            userName: s.userName,
            energy: s.energy,
            habits: s.habits,
            schedule: s.schedule,
            challenges: s.challenges,
          },
          null,
          2
        );
      },

      resetAllData: () => {
        const energy = calculateEnergyScore({ sleepHours: 7.5, hrvScore: 68, streakMomentum: 4 });
        set({
          sleepHours: 7.5,
          hrvScore: 68,
          energy,
          habits: INITIAL_HABITS,
          schedule: generateDailySchedule(INITIAL_HABITS, energy, INITIAL_EVENTS, false),
          smartAdapted: false,
          challenges: INITIAL_CHALLENGES,
        });
      },
    }),
    {
      name: 'momentum-store-v1',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
