export type Period = 'morning' | 'afternoon' | 'evening';
export type EnergyCost = 'low' | 'medium' | 'high';
export type ThemeMode = 'light' | 'dark';

export interface EnergyCurve {
  morning: number;
  afternoon: number;
  evening: number;
}

export interface HealthMetricsInput {
  sleepHours: number;
  hrvScore: number;
  restingHeartRate?: number;
  streakMomentum?: number;
}

export interface Habit {
  id: string;
  user_id: string;
  name: string;
  emoji: string;
  category: string;
  preferred_time: Period;
  duration_minutes: number;
  micro_version: string;
  energy_cost: EnergyCost;
  current_streak: number;
  best_streak: number;
  is_active: boolean;
}

export interface CalendarEvent {
  id: string;
  title: string;
  start_time: string;
  end_time: string;
}

export interface ScheduleBlock {
  id: string;
  habit_id: string;
  name: string;
  emoji: string;
  period: Period;
  time: string;
  duration: number;
  energy_cost: EnergyCost;
  micro_version: string;
  completed: boolean;
  is_micro: boolean;
  skipped: boolean;
  adjusted_reason?: string;
}

export interface BuddyRecord {
  id: string;
  buddyName: string;
  inviteCode: string;
  ownerDoneToday: boolean;
  buddyDoneToday: boolean;
  buddyStreak: number;
  lastUpdated: string;
}

export interface ChallengeParticipant {
  id: string;
  displayName: string;
  daysCompleted: number;
  streak: number;
  isSelf?: boolean;
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  daysTotal: number;
  joined: boolean;
  participants: ChallengeParticipant[];
}

export interface CoachMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  suggestedReschedule?: boolean;
}
