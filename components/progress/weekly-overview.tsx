/**
 * WeeklyOverview Widget
 * Shows last 7 days of habit completion at a glance
 * Compact, collapsible, and theme-aware
 */

import { useThemeColors } from '@/hooks/use-theme-colors';
import { useHabitStore } from '@/lib/stores/habit-store';
import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

interface DayStat {
  date: string;
  dayName: string;
  dayNumber: number;
  completed: number;
  total: number;
  percentage: number;
}

interface WeeklyOverviewProps {
  initialExpanded?: boolean;
}

export function WeeklyOverview({ initialExpanded = true }: WeeklyOverviewProps) {
  const { colors } = useThemeColors();
  const { habits, getLogs } = useHabitStore();
  const [isExpanded, setIsExpanded] = useState(initialExpanded);

  // Calculate last 7 days stats
  const last7Days: DayStat[] = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - i));
    const dateString = date.toISOString().split('T')[0];
    const dayName = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][date.getDay()];
    const dayNumber = date.getDate();

    // Count completed habits for this day
    let completed = 0;
    let total = 0;

    habits.forEach((habit) => {
      // Only count habits that existed on this day
      const habitStartDate = new Date(habit.createdAt).toISOString().split('T')[0];
      if (dateString >= habitStartDate) {
        total++;
        const logs = getLogs(habit.id);
        const log = logs.find((l) => l.date === dateString);
        if (log?.status === 'done') {
          completed++;
        }
      }
    });

    const percentage = total > 0 ? (completed / total) * 100 : 0;

    return {
      date: dateString,
      dayName,
      dayNumber,
      completed,
      total,
      percentage,
    };
  });

  const weeklyAverage = last7Days.reduce((sum, day) => sum + day.percentage, 0) / 7;
  const today = new Date().toISOString().split('T')[0];

  const getStatusIcon = (day: DayStat) => {
    if (day.total === 0) return null; // No habits existed yet
    if (day.percentage === 100) return 'checkmark-circle';
    if (day.percentage >= 50) return 'checkmark-circle-outline';
    if (day.percentage > 0) return 'ellipse-outline';
    return 'ellipse-outline';
  };

  const getStatusColor = (day: DayStat) => {
    if (day.total === 0) return colors.textTertiary;
    if (day.percentage === 100) return colors.success;
    if (day.percentage >= 50) return colors.warning;
    if (day.percentage > 0) return colors.alert;
    return colors.textTertiary;
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.card, borderColor: colors.border }]}>
      {/* Header */}
      <Pressable
        onPress={() => setIsExpanded(!isExpanded)}
        style={styles.header}
      >
        <View style={styles.headerLeft}>
          <Ionicons name="calendar" size={24} color={colors.primary} />
          <View>
            <Text style={[styles.headerTitle, { color: colors.text }]}>
              Weekly Overview
            </Text>
            <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
              {Math.round(weeklyAverage)}% average completion
            </Text>
          </View>
        </View>
        <Ionicons 
          name={isExpanded ? "chevron-down" : "chevron-forward"} 
          size={20} 
          color={colors.textSecondary} 
        />
      </Pressable>

      {/* Content */}
      {isExpanded && (
        <Animated.View
          entering={FadeIn.duration(200)}
          exiting={FadeOut.duration(200)}
          style={styles.content}
        >
          <View style={styles.weekGrid}>
            {last7Days.map((day) => {
              const isToday = day.date === today;
              
              return (
                <View key={day.date} style={styles.dayColumn}>
                  <Text style={[styles.dayName, { color: colors.textSecondary }]}>
                    {day.dayName}
                  </Text>
                  <View
                    style={[
                      styles.dayCircle,
                      { backgroundColor: colors.cardSecondary, borderColor: colors.border },
                      isToday && { borderColor: colors.primary, borderWidth: 2 },
                    ]}
                  >
                    {getStatusIcon(day) && (
                      <Ionicons
                        name={getStatusIcon(day) as any}
                        size={24}
                        color={getStatusColor(day)}
                      />
                    )}
                  </View>
                  <Text style={[styles.dayNumber, { color: colors.textTertiary }]}>
                    {day.dayNumber}
                  </Text>
                  {day.total > 0 && (
                    <Text style={[styles.dayStats, { color: colors.textTertiary }]}>
                      {day.completed}/{day.total}
                    </Text>
                  )}
                </View>
              );
            })}
          </View>

          {/* Legend */}
          <View style={[styles.legend, { backgroundColor: colors.cardSecondary, borderColor: colors.border }]}>
            <View style={styles.legendItem}>
              <Ionicons name="checkmark-circle" size={18} color={colors.success} />
              <Text style={[styles.legendText, { color: colors.textSecondary }]}>All done</Text>
            </View>
            <View style={styles.legendItem}>
              <Ionicons name="checkmark-circle-outline" size={18} color={colors.warning} />
              <Text style={[styles.legendText, { color: colors.textSecondary }]}>50%+</Text>
            </View>
            <View style={styles.legendItem}>
              <Ionicons name="ellipse-outline" size={18} color={colors.alert} />
              <Text style={[styles.legendText, { color: colors.textSecondary }]}>Some</Text>
            </View>
            <View style={styles.legendItem}>
              <Ionicons name="ellipse-outline" size={18} color={colors.textTertiary} />
              <Text style={[styles.legendText, { color: colors.textSecondary }]}>None</Text>
            </View>
          </View>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 20,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  icon: {
    fontSize: 24,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 2,
  },
  headerSubtitle: {
    fontSize: 13,
    fontWeight: '500',
  },
  chevron: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  weekGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  dayColumn: {
    alignItems: 'center',
    flex: 1,
  },
  dayName: {
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  dayCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
    borderWidth: 1,
  },
  statusIcon: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  dayNumber: {
    fontSize: 11,
    fontWeight: '500',
    marginBottom: 2,
  },
  dayStats: {
    fontSize: 10,
    fontWeight: '600',
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  legendIcon: {
    fontSize: 16,
  },
  legendText: {
    fontSize: 11,
    fontWeight: '500',
  },
});
