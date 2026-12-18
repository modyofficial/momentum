import {
  CalendarEvent,
  EnergyCurve,
  Habit,
  HealthMetricsInput,
  Period,
  ScheduleBlock,
} from '@/types';

const PERIOD_BASE_WINDOWS: Record<Period, string[]> = {
  morning: ['07:15', '08:00', '08:45', '09:30'],
  afternoon: ['13:00', '14:15', '15:30', '16:30'],
  evening: ['19:30', '20:30', '21:15', '22:00'],
};

function clampScore(value: number): number {
  return Math.max(15, Math.min(98, Math.round(value)));
}

/**
 * Computes Morning, Afternoon, and Evening energy levels (0-100)
 * from sleep duration, HRV score, and optional momentum bonus.
 */
export function calculateEnergyScore(input: HealthMetricsInput): EnergyCurve {
  const sleepFactor = Math.min(1.1, Math.max(0.45, input.sleepHours / 7.8));
  const hrvFactor = Math.min(1.15, Math.max(0.55, input.hrvScore / 68));
  const bonus = Math.min(8, (input.streakMomentum || 0) * 1.2);

  const baseMorning = 74 * sleepFactor * 0.6 + 74 * hrvFactor * 0.4 + bonus;
  const morning = clampScore(baseMorning);
  const afternoon = clampScore(morning - 20 + (input.sleepHours >= 7 ? 4 : -6));
  const evening = clampScore(afternoon - 18);

  return { morning, afternoon, evening };
}

function overlapsCalendar(timeHHMM: string, durationMin: number, events: CalendarEvent[]): boolean {
  const [hh, mm] = timeHHMM.split(':').map(Number);
  const startMin = hh * 60 + mm;
  const endMin = startMin + durationMin;

  return events.some((ev) => {
    const evStart = new Date(ev.start_time);
    const evEnd = new Date(ev.end_time);
    const evS = evStart.getHours() * 60 + evStart.getMinutes();
    const evE = evEnd.getHours() * 60 + evEnd.getMinutes();
    return startMin < evE && endMin > evS;
  });
}

function pickBestPeriod(habit: Habit, energy: EnergyCurve, forceSmartAdapt: boolean): Period {
  if (!forceSmartAdapt) return habit.preferred_time;
  if (habit.energy_cost === 'high') {
    const best = (['morning', 'afternoon', 'evening'] as Period[]).sort(
      (a, b) => energy[b] - energy[a]
    )[0];
    return best;
  }
  if (habit.energy_cost === 'low' && energy.morning < 55) {
    return 'evening';
  }
  return habit.preferred_time;
}

/**
 * Generates an energy-matched daily schedule and avoids calendar meeting collisions.
 */
export function generateDailySchedule(
  habits: Habit[],
  energy: EnergyCurve,
  events: CalendarEvent[],
  smartAdapt = false
): ScheduleBlock[] {
  const usedSlots: Record<Period, number> = { morning: 0, afternoon: 0, evening: 0 };

  return habits
    .filter((h) => h.is_active)
    .map((habit) => {
      const period = pickBestPeriod(habit, energy, smartAdapt);
      const candidates = PERIOD_BASE_WINDOWS[period];
      let slotIndex = usedSlots[period] % candidates.length;
      let chosenTime = candidates[slotIndex];

      for (let attempt = 0; attempt < candidates.length; attempt++) {
        const candidate = candidates[(slotIndex + attempt) % candidates.length];
        if (!overlapsCalendar(candidate, habit.duration_minutes, events)) {
          chosenTime = candidate;
          slotIndex = (slotIndex + attempt + 1) % candidates.length;
          break;
        }
      }
      usedSlots[period] = slotIndex;

      const lowEnergyPeriod = energy[period] < 45 && habit.energy_cost === 'high';
      const duration = lowEnergyPeriod ? Math.max(10, Math.round(habit.duration_minutes * 0.6)) : habit.duration_minutes;

      return {
        id: `${habit.id}-${period}`,
        habit_id: habit.id,
        name: habit.name,
        emoji: habit.emoji,
        period,
        time: chosenTime,
        duration,
        energy_cost: habit.energy_cost,
        micro_version: habit.micro_version,
        completed: false,
        is_micro: false,
        skipped: false,
        adjusted_reason: lowEnergyPeriod
          ? 'تم تقليص المدة تلقائياً لتناسب انخفاض الطاقة'
          : smartAdapt && period !== habit.preferred_time
          ? 'نُقلت لأعلى فترة طاقة اليوم'
          : undefined,
      };
    });
}
