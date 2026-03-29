/**
 * Storage layer using AsyncStorage
 * Simple key-value persistence for habits and logs
 */

import type { Theme } from '@/constants/colors';
import type { DailyLog, Habit } from '@/types/habit';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Storage keys
const HABITS_KEY = '@simple_habits:habits';
const LOGS_KEY = '@simple_habits:logs';
const THEME_KEY = '@simple_habits:theme';

/**
 * Generic storage helpers
 */
async function getItem<T>(key: string): Promise<T | null> {
  try {
    const jsonValue = await AsyncStorage.getItem(key);
    return jsonValue != null ? JSON.parse(jsonValue) : null;
  } catch (error) {
    console.error(`Error reading ${key}:`, error);
    return null;
  }
}

async function setItem<T>(key: string, value: T): Promise<void> {
  try {
    const jsonValue = JSON.stringify(value);
    await AsyncStorage.setItem(key, jsonValue);
  } catch (error) {
    console.error(`Error writing ${key}:`, error);
    throw error;
  }
}

/**
 * Habits storage operations
 */

export async function loadHabits(): Promise<Habit[]> {
  const habits = await getItem<Habit[]>(HABITS_KEY);
  return habits || [];
}

export async function saveHabits(habits: Habit[]): Promise<void> {
  await setItem(HABITS_KEY, habits);
}

export async function addHabit(habit: Habit): Promise<void> {
  const habits = await loadHabits();
  habits.push(habit);
  await saveHabits(habits);
}

export async function updateHabit(
  id: string,
  updates: Partial<Habit>
): Promise<void> {
  const habits = await loadHabits();
  const index = habits.findIndex((h) => h.id === id);
  
  if (index === -1) {
    throw new Error(`Habit with id ${id} not found`);
  }

  habits[index] = { ...habits[index], ...updates };
  await saveHabits(habits);
}

export async function deleteHabit(id: string): Promise<void> {
  const habits = await loadHabits();
  const filtered = habits.filter((h) => h.id !== id);
  await saveHabits(filtered);
  
  // Also delete all logs for this habit
  const logs = await loadLogs();
  const filteredLogs = logs.filter((l) => l.habitId !== id);
  await saveLogs(filteredLogs);
}

export async function getHabitById(id: string): Promise<Habit | null> {
  const habits = await loadHabits();
  return habits.find((h) => h.id === id) || null;
}

/**
 * Daily logs storage operations
 */

export async function loadLogs(): Promise<DailyLog[]> {
  const logs = await getItem<DailyLog[]>(LOGS_KEY);
  return logs || [];
}

export async function saveLogs(logs: DailyLog[]): Promise<void> {
  await setItem(LOGS_KEY, logs);
}

export async function addLog(log: DailyLog): Promise<void> {
  const logs = await loadLogs();
  logs.push(log);
  await saveLogs(logs);
}

export async function updateLog(
  id: string,
  updates: Partial<DailyLog>
): Promise<void> {
  const logs = await loadLogs();
  const index = logs.findIndex((l) => l.id === id);
  
  if (index === -1) {
    throw new Error(`Log with id ${id} not found`);
  }

  logs[index] = { ...logs[index], ...updates };
  await saveLogs(logs);
}

export async function deleteLog(id: string): Promise<void> {
  const logs = await loadLogs();
  const filtered = logs.filter((l) => l.id !== id);
  await saveLogs(filtered);
}

export async function getLogsByHabitId(habitId: string): Promise<DailyLog[]> {
  const logs = await loadLogs();
  return logs.filter((l) => l.habitId === habitId);
}

export async function getLogsByDate(date: string): Promise<DailyLog[]> {
  const logs = await loadLogs();
  return logs.filter((l) => l.date === date);
}

export async function getLogByHabitAndDate(
  habitId: string,
  date: string
): Promise<DailyLog | null> {
  const logs = await loadLogs();
  return logs.find((l) => l.habitId === habitId && l.date === date) || null;
}

/**
 * Utility: Clear all data (for testing/reset)
 */
export async function clearAllData(): Promise<void> {
  try {
    await AsyncStorage.multiRemove([HABITS_KEY, LOGS_KEY]);
  } catch (error) {
    console.error('Error clearing data:', error);
    throw error;
  }
}

/**
 * Utility: Get storage info (for debugging)
 */
export async function getStorageInfo(): Promise<{
  habitsCount: number;
  logsCount: number;
}> {
  const habits = await loadHabits();
  const logs = await loadLogs();
  
  return {
    habitsCount: habits.length,
    logsCount: logs.length,
  };
}

/**
 * Theme preference storage
 */
export async function saveTheme(theme: Theme): Promise<void> {
  try {
    await AsyncStorage.setItem(THEME_KEY, theme);
  } catch (error) {
    console.error('Failed to save theme:', error);
  }
}

export async function loadTheme(): Promise<Theme | null> {
  try {
    const theme = await AsyncStorage.getItem(THEME_KEY);
    return (theme as Theme) || null;
  } catch (error) {
    console.error('Failed to load theme:', error);
    return null;
  }
}
