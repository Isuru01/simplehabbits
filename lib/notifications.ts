/**
 * Notification management utilities
 * Handles permission requests, scheduling, and cancellation
 */

import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const NOTIFICATIONS_ENABLED_KEY = '@simple_habits_notifications_enabled';

// Configure notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export interface NotificationSettings {
  enabled: boolean;
  time: string; // HH:MM format, e.g., "09:00"
  smartReminders: boolean; // Remind after 2 consecutive misses
  celebrateStreaks: boolean; // Celebrate milestone streaks
}

export const DEFAULT_NOTIFICATION_SETTINGS: NotificationSettings = {
  enabled: false,
  time: '09:00',
  smartReminders: true,
  celebrateStreaks: true,
};

/**
 * Request notification permissions from the user
 */
export async function requestNotificationPermissions(): Promise<boolean> {
  if (Platform.OS === 'web') {
    return false; // Notifications not supported on web
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    return false;
  }

  // On Android, configure the notification channel
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'Habit Reminders',
      importance: Notifications.AndroidImportance.DEFAULT,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FF231F7C',
    });
  }

  return true;
}

/**
 * Check if notifications are enabled globally
 */
export async function areNotificationsEnabled(): Promise<boolean> {
  try {
    const value = await AsyncStorage.getItem(NOTIFICATIONS_ENABLED_KEY);
    return value === 'true';
  } catch {
    return false;
  }
}

/**
 * Set global notification enabled state
 */
export async function setNotificationsEnabled(enabled: boolean): Promise<void> {
  await AsyncStorage.setItem(NOTIFICATIONS_ENABLED_KEY, enabled.toString());
}

/**
 * Schedule a daily reminder notification for a habit
 */
export async function scheduleDailyReminder(
  habitId: string,
  habitName: string,
  hour: number,
  minute: number
): Promise<string | null> {
  try {
    if (Platform.OS === 'web') {
      return null;
    }

    // Cancel existing notifications for this habit
    await cancelHabitNotifications(habitId);

    // Schedule new notification
    const trigger: Notifications.DailyTriggerInput = {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
    };

    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: '⏰ Time for your habit!',
        body: habitName,
        data: { habitId, type: 'daily_reminder' },
        sound: true,
      },
      trigger,
    });

    return id;
  } catch (error) {
    console.error('Failed to schedule notification:', error);
    return null;
  }
}

/**
 * Schedule a smart reminder after consecutive misses
 */
export async function scheduleSmartReminder(
  habitId: string,
  habitName: string,
  missCount: number
): Promise<string | null> {
  try {
    if (Platform.OS === 'web') {
      return null;
    }

    // Schedule for 2 hours from now
    const triggerDate = new Date(Date.now() + 2 * 60 * 60 * 1000);

    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: '💪 Never Miss Twice',
        body: `You've missed "${habitName}" ${missCount} times. Get back on track today!`,
        data: { habitId, type: 'smart_reminder' },
        sound: true,
      },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: triggerDate },
    });

    return id;
  } catch (error) {
    console.error('Failed to schedule smart reminder:', error);
    return null;
  }
}

/**
 * Send a streak celebration notification
 */
export async function sendStreakCelebration(
  habitName: string,
  streakDays: number
): Promise<void> {
  try {
    if (Platform.OS === 'web') {
      return;
    }

    let emoji = '🎉';
    let title = 'Great job!';
    
    if (streakDays >= 100) {
      emoji = '🏆';
      title = 'Legendary streak!';
    } else if (streakDays >= 50) {
      emoji = '🔥';
      title = 'Amazing streak!';
    } else if (streakDays >= 21) {
      emoji = '⭐';
      title = 'Habit formed!';
    } else if (streakDays >= 7) {
      emoji = '🌟';
      title = 'One week strong!';
    }

    await Notifications.scheduleNotificationAsync({
      content: {
        title: `${emoji} ${title}`,
        body: `${streakDays} day streak on "${habitName}"! Keep it up!`,
        data: { type: 'celebration' },
        sound: true,
      },
      trigger: null, // Send immediately
    });
  } catch (error) {
    console.error('Failed to send celebration:', error);
  }
}

/**
 * Cancel all notifications for a specific habit
 */
export async function cancelHabitNotifications(habitId: string): Promise<void> {
  try {
    if (Platform.OS === 'web') {
      return;
    }

    const scheduled = await Notifications.getAllScheduledNotificationsAsync();
    const habitNotifications = scheduled.filter(
      (notif) => notif.content.data?.habitId === habitId
    );

    for (const notif of habitNotifications) {
      await Notifications.cancelScheduledNotificationAsync(notif.identifier);
    }
  } catch (error) {
    console.error('Failed to cancel habit notifications:', error);
  }
}

/**
 * Cancel all scheduled notifications
 */
export async function cancelAllNotifications(): Promise<void> {
  try {
    if (Platform.OS === 'web') {
      return;
    }

    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch (error) {
    console.error('Failed to cancel all notifications:', error);
  }
}

/**
 * Get all scheduled notifications (for debugging)
 */
export async function getScheduledNotifications() {
  if (Platform.OS === 'web') {
    return [];
  }

  return await Notifications.getAllScheduledNotificationsAsync();
}

/**
 * Parse time string (HH:MM) to hour and minute
 */
export function parseTimeString(timeString: string): { hour: number; minute: number } {
  const [hourStr, minuteStr] = timeString.split(':');
  return {
    hour: parseInt(hourStr, 10),
    minute: parseInt(minuteStr, 10),
  };
}

/**
 * Format hour and minute to time string (HH:MM)
 */
export function formatTimeString(hour: number, minute: number): string {
  const hourStr = hour.toString().padStart(2, '0');
  const minuteStr = minute.toString().padStart(2, '0');
  return `${hourStr}:${minuteStr}`;
}
