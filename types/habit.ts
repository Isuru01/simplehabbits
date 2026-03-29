/**
 * Core data models for Simple Habits
 * Science-based habit tracking with non-judgmental UX
 */

// Habit category types
export type HabitCategory =
  | "simple" // Build - simple habits (water, stretch, journal)
  | "moderate" // Build - moderate habits (gym, study, meditation)
  | "high" // Build - high effort habits (daily workouts, deep work)
  | "distraction" // Reduce - distractions (social media, phone overuse)
  | "compulsive"; // Reduce - compulsive habits (nail-biting, snacking)

export type HabitType = "build" | "reduce";

export type CheckInStatus = "done" | "skipped" | "pending";

export type TrendType = "improving" | "steady" | "declining";

/**
 * Main Habit model
 */
export interface Habit {
  id: string; // UUID
  name: string; // "Morning meditation"
  type: HabitType; // 'build' or 'reduce'
  category: HabitCategory; // Effort/category
  targetDays: number; // 67 (user can edit)
  targetDaysRange: [number, number]; // [60, 75] (for reference)
  startDate: string; // ISO date: "2026-01-15"
  createdAt: string; // ISO timestamp
  isActive: boolean; // true (for pause/archive)
  notes?: string; // Optional user notes
  reminder?: HabitReminder; // Optional reminder settings
}

/**
 * Habit reminder settings
 */
export interface HabitReminder {
  enabled: boolean; // Whether reminders are on
  time: string; // HH:MM format, e.g., "09:00"
  notificationId?: string; // Scheduled notification ID
}

/**
 * Daily check-in log
 */
export interface DailyLog {
  id: string; // UUID
  habitId: string; // Foreign key to Habit
  date: string; // ISO date: "2026-01-15"
  status: CheckInStatus; // 'done' | 'skipped' | 'pending'
  timestamp: string; // ISO timestamp of check-in
  notes?: string; // Optional user notes
}

/**
 * Progress summary (computed from logs)
 */
export interface ProgressSummary {
  habitId: string;
  totalDays: number; // Target days
  completedDays: number; // Days marked 'done'
  completionPercentage: number; // (completedDays / totalDays) * 100
  currentStreak: number; // Consecutive 'done' days
  consecutiveMisses: number; // Consecutive 'skipped' days (for "Never Miss Twice")
  trend: TrendType; // 'improving' | 'steady' | 'declining'
  estimatedCompletionDate: string | null; // ISO date if on track, null if not enough data
  daysElapsed: number; // Days since start
  last7Days: DailyLog[]; // Recent logs
  last30Days: DailyLog[]; // Monthly logs
}

/**
 * Never Miss Twice feedback
 */
export interface NeverMissTwiceFeedback {
  level: "success" | "warning" | "alert";
  message: string;
  color: "green" | "yellow" | "orange";
  consecutiveMisses: number;
}

/**
 * Target days configuration
 */
export interface TargetDaysConfig {
  targetDays: number;
  range: [number, number];
  description: string;
}

/**
 * Habit with today's log (for Today screen)
 */
export interface HabitWithLog extends Habit {
  todayLog?: DailyLog;
  progress?: ProgressSummary;
  neverMissTwice?: NeverMissTwiceFeedback;
}
