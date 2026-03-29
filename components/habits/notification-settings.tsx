/**
 * Notification Settings Component
 * Reusable component for configuring habit reminders
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Switch,
  Pressable,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useThemeColors } from '@/hooks/use-theme-colors';
import type { HabitReminder } from '@/types/habit';

interface NotificationSettingsProps {
  reminder?: HabitReminder;
  onChange: (reminder: HabitReminder) => void;
  disabled?: boolean;
}

export function NotificationSettings({
  reminder,
  onChange,
  disabled = false,
}: NotificationSettingsProps) {
  const { colors } = useThemeColors();
  const [showTimePicker, setShowTimePicker] = useState(false);

  const currentReminder: HabitReminder = reminder || {
    enabled: false,
    time: '09:00',
  };

  // Parse time string to Date object
  const getTimeAsDate = (): Date => {
    const [hours, minutes] = currentReminder.time.split(':').map(Number);
    const date = new Date();
    date.setHours(hours, minutes, 0, 0);
    return date;
  };

  const handleToggle = (enabled: boolean) => {
    onChange({
      ...currentReminder,
      enabled,
    });
  };

  const handleTimeChange = (event: any, selectedDate?: Date) => {
    setShowTimePicker(Platform.OS === 'ios'); // Keep open on iOS

    if (selectedDate) {
      const hours = selectedDate.getHours();
      const minutes = selectedDate.getMinutes();
      const timeString = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
      
      onChange({
        ...currentReminder,
        time: timeString,
      });
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.card }]}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Ionicons name="notifications" size={20} color={colors.primary} />
          <Text style={[styles.title, { color: colors.text }]}>
            Daily Reminder
          </Text>
        </View>
        <Switch
          value={currentReminder.enabled}
          onValueChange={handleToggle}
          disabled={disabled}
          trackColor={{
            false: colors.border,
            true: colors.primary + '80',
          }}
          thumbColor={currentReminder.enabled ? colors.primary : colors.textSecondary}
        />
      </View>

      {currentReminder.enabled && (
        <>
          <Text style={[styles.description, { color: colors.textSecondary }]}>
            Get reminded to check in with this habit every day
          </Text>

          <Pressable
            onPress={() => setShowTimePicker(true)}
            style={({ pressed }) => [
              styles.timePicker,
              { backgroundColor: colors.cardSecondary, borderColor: colors.border },
              pressed && styles.timePickerPressed,
            ]}
            disabled={disabled}
          >
            <Ionicons name="time" size={20} color={colors.text} />
            <Text style={[styles.timeText, { color: colors.text }]}>
              {formatTime(currentReminder.time)}
            </Text>
            <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
          </Pressable>

          {showTimePicker && (
            <DateTimePicker
              value={getTimeAsDate()}
              mode="time"
              is24Hour={false}
              display="default"
              onChange={handleTimeChange}
            />
          )}
        </>
      )}
    </View>
  );
}

// Format 24h time to 12h with AM/PM
function formatTime(time: string): string {
  const [hours, minutes] = time.split(':').map(Number);
  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours % 12 || 12;
  return `${displayHours}:${minutes.toString().padStart(2, '0')} ${period}`;
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    padding: 16,
    gap: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
  },
  description: {
    fontSize: 13,
    lineHeight: 18,
  },
  timePicker: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  timePickerPressed: {
    opacity: 0.7,
  },
  timeText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
  },
});
