/**
 * Zustand store for habit management
 * Global state with persistence via AsyncStorage
 */

import {
  calculateProgress,
  generateId,
  getConsecutiveMisses,
  getDefaultTargetDays,
  getNeverMissTwiceFeedback,
  getTodayDate,
  getTodayLog,
} from "@/lib/habit-logic";
import * as storage from "@/lib/storage";
import { userStorage } from "@/lib/user-storage";
import {
  scheduleDailyReminder,
  cancelHabitNotifications,
  parseTimeString,
  requestNotificationPermissions,
  areNotificationsEnabled,
  scheduleSmartReminder,
  sendStreakCelebration,
} from "@/lib/notifications";
import type {
  CheckInStatus,
  DailyLog,
  Habit,
  HabitCategory,
  HabitType,
  HabitWithLog,
  ProgressSummary,
  HabitReminder,
} from "@/types/habit";
import type { UserProfile } from "@/types/user";
import { create } from "zustand";

interface CreateHabitInput {
  name: string;
  type: HabitType;
  category: HabitCategory;
  targetDays?: number; // Optional: user can override default
  startDate?: string; // Optional: defaults to today
  notes?: string;
  reminder?: HabitReminder; // Optional: notification settings
}

interface HabitStore {
  // State
  habits: Habit[];
  logs: DailyLog[];
  userProfile: UserProfile | null;
  isLoading: boolean;
  error: string | null;

  // Actions
  loadData: () => Promise<void>;
  loadUserProfile: () => Promise<void>;
  createHabit: (input: CreateHabitInput) => Promise<Habit>;
  updateHabit: (id: string, updates: Partial<Habit>) => Promise<void>;
  deleteHabit: (id: string) => Promise<void>;
  checkIn: (
    habitId: string,
    status: CheckInStatus,
    notes?: string,
  ) => Promise<void>;
  updateLogNotes: (logId: string, notes: string) => Promise<void>;

  // Computed getters
  getHabitProgress: (habitId: string) => ProgressSummary | null;
  getTodayHabits: () => HabitWithLog[];
  getActiveHabits: () => Habit[];
  getLogs: (habitId: string) => DailyLog[];

  // Utility
  clearError: () => void;
  resetData: () => Promise<void>;
}

export const useHabitStore = create<HabitStore>((set, get) => ({
  // Initial state
  habits: [],
  logs: [],
  userProfile: null,
  isLoading: false,
  error: null,

  // Load all data from AsyncStorage
  loadData: async () => {
    set({ isLoading: true, error: null });
    try {
      const [habits, logs, profile] = await Promise.all([
        storage.loadHabits(),
        storage.loadLogs(),
        userStorage.getProfile(),
      ]);
      set({ habits, logs, userProfile: profile, isLoading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "Failed to load data",
        isLoading: false,
      });
    }
  },

  // Load user profile
  loadUserProfile: async () => {
    try {
      const profile = await userStorage.getProfile();
      set({ userProfile: profile });
    } catch (error) {
      console.error("Failed to load user profile:", error);
    }
  },

  // Create a new habit
  createHabit: async (input) => {
    set({ error: null });
    try {
      const config = getDefaultTargetDays(input.type, input.category);

      const newHabit: Habit = {
        id: generateId(),
        name: input.name.trim(),
        type: input.type,
        category: input.category,
        targetDays: input.targetDays || config.targetDays,
        targetDaysRange: config.range,
        startDate: input.startDate || getTodayDate(),
        createdAt: new Date().toISOString(),
        isActive: true,
        notes: input.notes,
        reminder: input.reminder,
      };

      let finalHabit = { ...newHabit };

      // Schedule notification if reminder is enabled
      if (input.reminder?.enabled) {
        const { hour, minute } = parseTimeString(input.reminder.time);
        const notificationId = await scheduleDailyReminder(
          newHabit.id,
          newHabit.name,
          hour,
          minute
        );

        if (notificationId) {
          finalHabit.reminder = {
            ...input.reminder,
            notificationId,
          };
        }
      }

      await storage.addHabit(finalHabit);
      set((state) => ({ habits: [...state.habits, finalHabit] }));

      return finalHabit;
    } catch (error) {
      const errorMsg =
        error instanceof Error ? error.message : "Failed to create habit";
      set({ error: errorMsg });
      throw new Error(errorMsg);
    }
  },

  // Update an existing habit
  updateHabit: async (id, updates) => {
    set({ error: null });
    try {
      const state = get();
      const existingHabit = state.habits.find((h) => h.id === id);

      // Handle notification updates if reminder changed
      if (updates.reminder !== undefined && existingHabit) {
        const oldReminder = existingHabit.reminder;
        const newReminder = updates.reminder;

        // Cancel old notifications if they exist
        if (oldReminder?.notificationId) {
          await cancelHabitNotifications(id);
        }

        // Schedule new notification if enabled
        if (newReminder?.enabled) {
          const { hour, minute } = parseTimeString(newReminder.time);
          const notificationId = await scheduleDailyReminder(
            id,
            existingHabit.name,
            hour,
            minute
          );

          if (notificationId) {
            updates.reminder = {
              ...newReminder,
              notificationId,
            };
          }
        }
      }

      await storage.updateHabit(id, updates);
      set((state) => ({
        habits: state.habits.map((h) =>
          h.id === id ? { ...h, ...updates } : h,
        ),
      }));
    } catch (error) {
      const errorMsg =
        error instanceof Error ? error.message : "Failed to update habit";
      set({ error: errorMsg });
      throw new Error(errorMsg);
    }
  },

  // Delete a habit (and all its logs)
  deleteHabit: async (id) => {
    set({ error: null });
    try {
      // Cancel all notifications for this habit
      await cancelHabitNotifications(id);

      await storage.deleteHabit(id);
      set((state) => ({
        habits: state.habits.filter((h) => h.id !== id),
        logs: state.logs.filter((l) => l.habitId !== id),
      }));
    } catch (error) {
      const errorMsg =
        error instanceof Error ? error.message : "Failed to delete habit";
      set({ error: errorMsg });
      throw new Error(errorMsg);
    }
  },

  // Check in for a habit
  checkIn: async (habitId, status, notes) => {
    set({ error: null });
    try {
      const today = getTodayDate();
      const existingLog = await storage.getLogByHabitAndDate(habitId, today);
      const state = get();
      const habit = state.habits.find((h) => h.id === habitId);

      if (existingLog) {
        // Update existing log
        const updates = {
          status,
          timestamp: new Date().toISOString(),
          notes,
        };
        await storage.updateLog(existingLog.id, updates);
        set((state) => ({
          logs: state.logs.map((l) =>
            l.id === existingLog.id ? { ...l, ...updates } : l,
          ),
        }));
      } else {
        // Create new log
        const newLog: DailyLog = {
          id: generateId(),
          habitId,
          date: today,
          status,
          timestamp: new Date().toISOString(),
          notes,
        };
        await storage.addLog(newLog);
        set((state) => ({ logs: [...state.logs, newLog] }));
      }

      // Post check-in actions
      if (habit) {
        // Smart Reminder: Check for 2 consecutive misses
        if (status === "skipped") {
          const habitLogs = state.logs.filter((l) => l.habitId === habitId);
          const consecutiveMisses = getConsecutiveMisses(
            habitLogs,
            habit.startDate
          );

          // Schedule smart reminder after 2 consecutive misses
          if (consecutiveMisses === 2 && habit.reminder?.enabled) {
            await scheduleSmartReminder(habitId, habit.name, consecutiveMisses);
          }
        }

        // Streak Celebrations: Trigger at milestones
        if (status === "done") {
          const habitLogs = state.logs.filter((l) => l.habitId === habitId);
          const progress = calculateProgress(habit, habitLogs);

          // Send celebration at key milestones
          const milestones = [7, 21, 50, 100];
          if (milestones.includes(progress.currentStreak)) {
            await sendStreakCelebration(habit.name, progress.currentStreak);
          }
        }
      }
    } catch (error) {
      const errorMsg =
        error instanceof Error ? error.message : "Failed to check in";
      set({ error: errorMsg });
      throw new Error(errorMsg);
    }
  },

  // Update notes on an existing log
  updateLogNotes: async (logId, notes) => {
    try {
      const updates = {
        notes: notes.trim() || undefined,
        timestamp: new Date().toISOString(),
      };
      await storage.updateLog(logId, updates);
      set((state) => ({
        logs: state.logs.map((l) =>
          l.id === logId ? { ...l, ...updates } : l,
        ),
      }));
    } catch (error) {
      const errorMsg =
        error instanceof Error ? error.message : "Failed to update notes";
      set({ error: errorMsg });
      throw new Error(errorMsg);
    }
  },

  // Get progress for a specific habit
  getHabitProgress: (habitId) => {
    const { habits, logs } = get();
    const habit = habits.find((h) => h.id === habitId);
    if (!habit) return null;

    const habitLogs = logs.filter((l) => l.habitId === habitId);
    return calculateProgress(habit, habitLogs);
  },

  // Get today's habits with logs and metadata
  getTodayHabits: () => {
    const { habits, logs } = get();
    const today = getTodayDate();

    return habits
      .filter((h) => h.isActive)
      .map((habit) => {
        const habitLogs = logs.filter((l) => l.habitId === habit.id);
        const todayLog = getTodayLog(habit, habitLogs);
        const progress = calculateProgress(habit, habitLogs);
        const consecutiveMisses = getConsecutiveMisses(
          habitLogs,
          habit.startDate,
        );
        const neverMissTwice = getNeverMissTwiceFeedback(consecutiveMisses);

        return {
          ...habit,
          todayLog,
          progress,
          neverMissTwice,
        } as HabitWithLog;
      })
      .sort((a, b) => {
        // Sort: pending first, then by creation date
        if (
          a.todayLog?.status === "pending" &&
          b.todayLog?.status !== "pending"
        )
          return -1;
        if (
          a.todayLog?.status !== "pending" &&
          b.todayLog?.status === "pending"
        )
          return 1;
        return (
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      });
  },

  // Get all active habits
  getActiveHabits: () => {
    const { habits } = get();
    return habits.filter((h) => h.isActive);
  },

  // Get logs for a specific habit
  getLogs: (habitId) => {
    const { logs } = get();
    return logs.filter((l) => l.habitId === habitId);
  },

  // Clear error state
  clearError: () => set({ error: null }),

  // Reset all data (for testing)
  resetData: async () => {
    set({ error: null });
    try {
      await storage.clearAllData();
      set({ habits: [], logs: [] });
    } catch (error) {
      const errorMsg =
        error instanceof Error ? error.message : "Failed to reset data";
      set({ error: errorMsg });
      throw new Error(errorMsg);
    }
  },
}));
