/**
 * Core business logic for Simple Habits
 * Science-based defaults and behavioral rules
 */

import type {
    DailyLog,
    Habit,
    HabitCategory,
    HabitType,
    NeverMissTwiceFeedback,
    ProgressSummary,
    TargetDaysConfig,
    TrendType,
} from '@/types/habit';
import { addDays, differenceInDays, formatISO, parseISO, startOfDay } from 'date-fns';

/**
 * Get default target days based on habit type and category
 * Based on behavioral science research (Lally et al., 2009)
 */
export function getDefaultTargetDays(
  type: HabitType,
  category: HabitCategory
): TargetDaysConfig {
  if (type === 'build') {
    switch (category) {
      case 'simple':
        return {
          targetDays: 25,
          range: [21, 30],
          description: 'Simple habits like water intake or stretching',
        };
      case 'moderate':
        return {
          targetDays: 67,
          range: [60, 75],
          description: 'Moderate habits like gym, study, or meditation',
        };
      case 'high':
        return {
          targetDays: 105,
          range: [90, 120],
          description: 'High-effort habits like daily workouts or deep work',
        };
      default:
        return { targetDays: 30, range: [21, 40], description: 'General habit' };
    }
  } else {
    // Reduce habits
    switch (category) {
      case 'distraction':
        return {
          targetDays: 45,
          range: [30, 60],
          description: 'Reducing distractions like social media or phone overuse',
        };
      case 'compulsive':
        return {
          targetDays: 75,
          range: [60, 90],
          description: 'Reducing compulsive habits',
        };
      default:
        return { targetDays: 45, range: [30, 60], description: 'General reduction habit' };
    }
  }
}

/**
 * Calculate consecutive misses for "Never Miss Twice" logic
 * Only looks at the last 2 days before today
 */
export function getConsecutiveMisses(
  logs: DailyLog[],
  habitStartDate: string
): number {
  const today = startOfDay(new Date());
  const startDate = startOfDay(parseISO(habitStartDate));
  
  // If habit just started today, no misses yet
  if (differenceInDays(today, startDate) === 0) {
    return 0;
  }

  // Sort logs by date descending (most recent first)
  const sortedLogs = [...logs].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  let consecutiveMisses = 0;

  // Check yesterday and day before yesterday
  for (let i = 1; i <= 2; i++) {
    const checkDate = addDays(today, -i);
    const dateStr = formatISO(checkDate, { representation: 'date' });

    const log = sortedLogs.find((l) => l.date === dateStr);

    if (!log || log.status === 'skipped') {
      consecutiveMisses++;
    } else if (log.status === 'done') {
      // Stop counting if we hit a 'done'
      break;
    }
  }

  return consecutiveMisses;
}

/**
 * Get "Never Miss Twice" feedback message
 * Non-judgmental, supportive messaging
 */
export function getNeverMissTwiceFeedback(
  consecutiveMisses: number
): NeverMissTwiceFeedback {
  if (consecutiveMisses === 0) {
    return {
      level: 'success',
      message: "Great! You're on track 🌟",
      color: 'green',
      consecutiveMisses,
    };
  } else if (consecutiveMisses === 1) {
    return {
      level: 'warning',
      message: "No worries—let's get back on track today",
      color: 'yellow',
      consecutiveMisses,
    };
  } else {
    return {
      level: 'alert',
      message: 'Two days missed. Today is a great day to restart 💪',
      color: 'orange',
      consecutiveMisses,
    };
  }
}

/**
 * Calculate current streak (consecutive 'done' days)
 */
export function getCurrentStreak(logs: DailyLog[]): number {
  let streak = 0;
  const sortedLogs = [...logs].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  const today = startOfDay(new Date());
  let checkDate = today;

  // Count backwards from today
  for (const log of sortedLogs) {
    const logDate = startOfDay(parseISO(log.date));
    
    // If log is from the expected date and is 'done'
    if (differenceInDays(checkDate, logDate) === 0 && log.status === 'done') {
      streak++;
      checkDate = addDays(checkDate, -1);
    } else if (differenceInDays(checkDate, logDate) === 0) {
      // Log exists but not 'done', break streak
      break;
    }
  }

  return streak;
}

/**
 * Calculate trend: compare last 7 days to previous 7 days
 */
export function calculateTrend(logs: DailyLog[]): TrendType {
  const sortedLogs = [...logs].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  const last7 = sortedLogs.slice(0, 7).filter((l) => l.status === 'done').length;
  const previous7 = sortedLogs.slice(7, 14).filter((l) => l.status === 'done').length;

  if (last7 > previous7 + 1) return 'improving';
  if (last7 < previous7 - 1) return 'declining';
  return 'steady';
}

/**
 * Calculate comprehensive progress summary for a habit
 */
export function calculateProgress(habit: Habit, logs: DailyLog[]): ProgressSummary {
  const habitLogs = logs.filter((log) => log.habitId === habit.id);
  const completedLogs = habitLogs.filter((log) => log.status === 'done');
  const completedDays = completedLogs.length;
  const completionPercentage = Math.min(
    (completedDays / habit.targetDays) * 100,
    100
  );

  // Calculate days elapsed since start
  const today = startOfDay(new Date());
  const startDate = startOfDay(parseISO(habit.startDate));
  const daysElapsed = Math.max(differenceInDays(today, startDate), 0);

  // Consecutive misses
  const consecutiveMisses = getConsecutiveMisses(habitLogs, habit.startDate);

  // Current streak
  const currentStreak = getCurrentStreak(habitLogs);

  // Trend calculation
  const trend = calculateTrend(habitLogs);

  // Estimated completion date
  let estimatedCompletionDate: string | null = null;
  if (daysElapsed > 0 && completedDays > 0) {
    const averageDailyCompletion = completedDays / daysElapsed;
    if (averageDailyCompletion > 0) {
      const remainingDays = habit.targetDays - completedDays;
      const estimatedDaysToComplete = Math.ceil(remainingDays / averageDailyCompletion);
      const estimatedDate = addDays(today, estimatedDaysToComplete);
      estimatedCompletionDate = formatISO(estimatedDate, { representation: 'date' });
    }
  }

  // Sort logs for last 7/30 days
  const sortedLogs = [...habitLogs].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  return {
    habitId: habit.id,
    totalDays: habit.targetDays,
    completedDays,
    completionPercentage: Math.round(completionPercentage * 10) / 10, // Round to 1 decimal
    currentStreak,
    consecutiveMisses,
    trend,
    estimatedCompletionDate,
    daysElapsed,
    last7Days: sortedLogs.slice(0, 7),
    last30Days: sortedLogs.slice(0, 30),
  };
}

/**
 * Check if a habit needs check-in today
 */
export function needsCheckInToday(habit: Habit, logs: DailyLog[]): boolean {
  const today = formatISO(startOfDay(new Date()), { representation: 'date' });
  const startDate = habit.startDate;

  // If habit starts in the future, no check-in needed
  if (new Date(today) < new Date(startDate)) {
    return false;
  }

  // Check if there's already a log for today
  const todayLog = logs.find((log) => log.habitId === habit.id && log.date === today);

  // Needs check-in if no log or log is 'pending'
  return !todayLog || todayLog.status === 'pending';
}

/**
 * Get today's log for a habit
 */
export function getTodayLog(habit: Habit, logs: DailyLog[]): DailyLog | undefined {
  const today = formatISO(startOfDay(new Date()), { representation: 'date' });
  return logs.find((log) => log.habitId === habit.id && log.date === today);
}

/**
 * Generate a simple UUID (for demo purposes)
 * In production, consider using a library like uuid
 */
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Get today's date in ISO format (YYYY-MM-DD)
 */
export function getTodayDate(): string {
  return formatISO(startOfDay(new Date()), { representation: 'date' });
}

/**
 * Format date for display
 */
export function formatDisplayDate(dateStr: string): string {
  const date = parseISO(dateStr);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
