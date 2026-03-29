/**
 * Enhanced Statistics Utilities
 * Calculate advanced metrics: best streaks, yearly aggregations, habit strength
 */

import type { DailyLog, Habit } from "@/types/habit";
import {
    differenceInDays,
    eachDayOfInterval,
    eachMonthOfInterval,
    endOfMonth,
    endOfYear,
    format,
    startOfMonth,
    startOfYear,
} from "date-fns";

export interface StreakInfo {
  current: number;
  longest: number;
  longestStart: string;
  longestEnd: string;
}

export interface MonthlyStats {
  month: string; // e.g., "Jan 2026"
  completed: number;
  total: number;
  percentage: number;
}

export interface YearlyOverview {
  year: number;
  totalCompleted: number;
  totalPossible: number;
  completionRate: number;
  monthlyStats: MonthlyStats[];
  bestMonth: MonthlyStats | null;
  worstMonth: MonthlyStats | null;
}

export interface HabitStrength {
  score: number; // 0-100
  level: "Building" | "Developing" | "Strong" | "Excellent";
  consistency: number; // 0-100
  longevity: number; // days active
}

/**
 * Calculate current and longest streak
 */
export function calculateStreaks(logs: DailyLog[]): StreakInfo {
  if (logs.length === 0) {
    return {
      current: 0,
      longest: 0,
      longestStart: "",
      longestEnd: "",
    };
  }

  // Sort logs by date descending
  const sortedLogs = [...logs]
    .filter((log) => log.status === "done")
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  if (sortedLogs.length === 0) {
    return {
      current: 0,
      longest: 0,
      longestStart: "",
      longestEnd: "",
    };
  }

  let currentStreak = 0;
  let longestStreak = 0;
  let longestStart = "";
  let longestEnd = "";
  let tempStreak = 1;
  let tempStart = sortedLogs[0].date;
  let tempEnd = sortedLogs[0].date;

  // Calculate current streak from today backwards
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = 0; i < sortedLogs.length; i++) {
    const logDate = new Date(sortedLogs[i].date);
    logDate.setHours(0, 0, 0, 0);

    const daysDiff = differenceInDays(today, logDate);

    if (i === 0 && (daysDiff === 0 || daysDiff === 1)) {
      currentStreak = 1;

      // Continue counting backwards
      for (let j = 1; j < sortedLogs.length; j++) {
        const prevDate = new Date(sortedLogs[j - 1].date);
        const currDate = new Date(sortedLogs[j].date);
        prevDate.setHours(0, 0, 0, 0);
        currDate.setHours(0, 0, 0, 0);

        const diff = differenceInDays(prevDate, currDate);
        if (diff === 1) {
          currentStreak++;
        } else {
          break;
        }
      }
    }
  }

  // Calculate longest streak
  for (let i = 1; i < sortedLogs.length; i++) {
    const prevDate = new Date(sortedLogs[i - 1].date);
    const currDate = new Date(sortedLogs[i].date);
    prevDate.setHours(0, 0, 0, 0);
    currDate.setHours(0, 0, 0, 0);

    const diff = differenceInDays(prevDate, currDate);

    if (diff === 1) {
      tempStreak++;
      tempEnd = sortedLogs[i].date;
    } else {
      if (tempStreak > longestStreak) {
        longestStreak = tempStreak;
        longestStart = tempStart;
        longestEnd = tempEnd;
      }
      tempStreak = 1;
      tempStart = sortedLogs[i].date;
      tempEnd = sortedLogs[i].date;
    }
  }

  // Check last streak
  if (tempStreak > longestStreak) {
    longestStreak = tempStreak;
    longestStart = tempStart;
    longestEnd = tempEnd;
  }

  return {
    current: currentStreak,
    longest: longestStreak,
    longestStart,
    longestEnd,
  };
}

/**
 * Calculate yearly overview with monthly breakdowns
 */
export function calculateYearlyOverview(
  logs: DailyLog[],
  habit: Habit,
  year?: number,
): YearlyOverview {
  const targetYear = year || new Date().getFullYear();
  const yearStart = startOfYear(new Date(targetYear, 0, 1));
  const yearEnd = endOfYear(new Date(targetYear, 11, 31));
  const today = new Date();

  // Get all months in the year
  const months = eachMonthOfInterval({ start: yearStart, end: yearEnd });

  // Create logs map for quick lookup
  const logsMap = new Map<string, DailyLog>();
  logs.forEach((log) => {
    logsMap.set(log.date, log);
  });

  const monthlyStats: MonthlyStats[] = months.map((month) => {
    const monthStart = startOfMonth(month);
    const monthEnd = endOfMonth(month);

    // Only count days up to today if in current month
    const effectiveEnd =
      month.getMonth() === today.getMonth() &&
      month.getFullYear() === today.getFullYear()
        ? today
        : monthEnd;

    const daysInMonth = eachDayOfInterval({
      start: monthStart,
      end: effectiveEnd,
    });

    // Only count days after habit was created
    const habitCreated = new Date(habit.createdAt);
    const relevantDays = daysInMonth.filter((day) => day >= habitCreated);

    const completed = relevantDays.filter((day) => {
      const dateKey = format(day, "yyyy-MM-dd");
      const log = logsMap.get(dateKey);
      return log?.status === "done";
    }).length;

    const total = relevantDays.length;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

    return {
      month: format(month, "MMM yyyy"),
      completed,
      total,
      percentage,
    };
  });

  const totalCompleted = monthlyStats.reduce(
    (sum, stat) => sum + stat.completed,
    0,
  );
  const totalPossible = monthlyStats.reduce((sum, stat) => sum + stat.total, 0);
  const completionRate =
    totalPossible > 0 ? Math.round((totalCompleted / totalPossible) * 100) : 0;

  // Find best and worst months (only months with data)
  const monthsWithData = monthlyStats.filter((stat) => stat.total > 0);
  const bestMonth =
    monthsWithData.length > 0
      ? monthsWithData.reduce((best, stat) =>
          stat.percentage > best.percentage ? stat : best,
        )
      : null;
  const worstMonth =
    monthsWithData.length > 1
      ? monthsWithData.reduce((worst, stat) =>
          stat.percentage < worst.percentage ? stat : worst,
        )
      : null;

  return {
    year: targetYear,
    totalCompleted,
    totalPossible,
    completionRate,
    monthlyStats,
    bestMonth,
    worstMonth,
  };
}

/**
 * Calculate habit strength score
 */
export function calculateHabitStrength(
  logs: DailyLog[],
  habit: Habit,
): HabitStrength {
  const streaks = calculateStreaks(logs);
  const habitAge = differenceInDays(new Date(), new Date(habit.createdAt));

  // Consistency: percentage of days completed
  const completedLogs = logs.filter((log) => log.status === "done");
  const consistency =
    habitAge > 0
      ? Math.min(100, Math.round((completedLogs.length / habitAge) * 100))
      : 0;

  // Longevity factor: more points for older habits
  const longevityScore = Math.min(
    100,
    Math.round((habitAge / habit.targetDays) * 100),
  );

  // Streak factor: current streak matters more
  const streakScore = Math.min(100, streaks.current * 10 + streaks.longest * 2);

  // Overall score (weighted average)
  const score = Math.round(
    consistency * 0.5 + // 50% weight on consistency
      streakScore * 0.3 + // 30% weight on streaks
      longevityScore * 0.2, // 20% weight on longevity
  );

  let level: HabitStrength["level"];
  if (score < 25) level = "Building";
  else if (score < 50) level = "Developing";
  else if (score < 75) level = "Strong";
  else level = "Excellent";

  return {
    score: Math.min(100, score),
    level,
    consistency,
    longevity: habitAge,
  };
}

/**
 * Get best performing day of week
 */
export function getBestDayOfWeek(logs: DailyLog[]): {
  day: string;
  percentage: number;
} {
  const dayStats = new Map<number, { completed: number; total: number }>();

  logs.forEach((log) => {
    const date = new Date(log.date);
    const dayOfWeek = date.getDay(); // 0 = Sunday

    if (!dayStats.has(dayOfWeek)) {
      dayStats.set(dayOfWeek, { completed: 0, total: 0 });
    }

    const stats = dayStats.get(dayOfWeek)!;
    stats.total++;
    if (log.status === "done") {
      stats.completed++;
    }
  });

  let bestDay = { day: "Sunday", percentage: 0, dayNum: 0 };
  const dayNames = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];

  dayStats.forEach((stats, dayNum) => {
    const percentage = Math.round((stats.completed / stats.total) * 100);
    if (percentage > bestDay.percentage) {
      bestDay = { day: dayNames[dayNum], percentage, dayNum };
    }
  });

  return { day: bestDay.day, percentage: bestDay.percentage };
}
