/**
 * CalendarHeatmap - GitHub-style contribution heatmap
 * Shows habit activity over time with color intensity
 */

import { useThemeColors } from "@/hooks/use-theme-colors";
import type { DailyLog } from "@/types/habit";
import { Ionicons } from "@expo/vector-icons";
import {
    addDays,
    eachDayOfInterval,
    format,
    isSameDay,
    subDays
} from "date-fns";
import React, { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";

interface CalendarHeatmapProps {
  logs: DailyLog[];
  monthsToShow?: number;
}

interface DayData {
  date: Date;
  count: number; // 0 = no activity, 1 = partial, 2 = full
  status: "none" | "done" | "skipped" | "pending";
}

export function CalendarHeatmap({
  logs,
  monthsToShow = 6,
}: CalendarHeatmapProps) {
  const { colors } = useThemeColors();
  const [selectedDay, setSelectedDay] = useState<DayData | null>(null);
  const today = new Date();

  // Calculate date range (last N months)
  const endDate = today;
  const startDate = subDays(today, monthsToShow * 30);

  // Group logs by date
  const logsByDate = new Map<string, DailyLog>();
  logs.forEach((log) => {
    const dateKey = format(new Date(log.date), "yyyy-MM-dd");
    logsByDate.set(dateKey, log);
  });

  // Generate all days in range
  const allDays = eachDayOfInterval({ start: startDate, end: endDate });

  // Group by weeks (Sunday start)
  const weeks: DayData[][] = [];
  let currentWeek: DayData[] = [];

  // Pad start to Sunday
  const firstDay = allDays[0];
  const firstDayOfWeek = firstDay.getDay();
  for (let i = 0; i < firstDayOfWeek; i++) {
    currentWeek.push({
      date: subDays(firstDay, firstDayOfWeek - i),
      count: 0,
      status: "none",
    });
  }

  allDays.forEach((date) => {
    const dateKey = format(date, "yyyy-MM-dd");
    const log = logsByDate.get(dateKey);

    const dayData: DayData = {
      date,
      count: log?.status === "done" ? 2 : log?.status === "skipped" ? 1 : 0,
      status: log?.status || "none",
    };

    currentWeek.push(dayData);

    if (currentWeek.length === 7) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
  });

  // Add remaining days to last week
  if (currentWeek.length > 0) {
    while (currentWeek.length < 7) {
      currentWeek.push({
        date: addDays(currentWeek[currentWeek.length - 1].date, 1),
        count: 0,
        status: "none",
      });
    }
    weeks.push(currentWeek);
  }

  const getCellColor = (day: DayData) => {
    if (day.count === 0) return colors.border;
    if (day.status === "done") return colors.success;
    if (day.status === "skipped") return colors.warning;
    return colors.border;
  };

  const getIntensity = (day: DayData) => {
    if (day.count === 0) return 0.15;
    if (day.count === 1) return 0.5;
    return 1;
  };

  const handleDayPress = (day: DayData) => {
    if (day.date > today) return;
    setSelectedDay(day);
  };

  // Calculate stats
  const totalDays = allDays.length;
  const completedDays = allDays.filter((date) => {
    const dateKey = format(date, "yyyy-MM-dd");
    const log = logsByDate.get(dateKey);
    return log?.status === "done";
  }).length;
  const completionRate =
    totalDays > 0 ? Math.round((completedDays / totalDays) * 100) : 0;

  return (
    <Animated.View entering={FadeIn.duration(400)} style={styles.container}>
      {/* Stats Summary */}
      <View
        style={[styles.statsRow, { backgroundColor: colors.cardSecondary }]}
      >
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: colors.text }]}>
            {completedDays}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
            Completed
          </Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: colors.text }]}>
            {completionRate}%
          </Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
            Rate
          </Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: colors.text }]}>
            {monthsToShow}m
          </Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
            Period
          </Text>
        </View>
      </View>

      {/* Heatmap Grid */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.heatmapContainer}>
          {/* Day labels */}
          <View style={styles.dayLabels}>
            <Text style={[styles.dayLabel, { color: colors.textTertiary }]}>
              S
            </Text>
            <Text style={[styles.dayLabel, { color: colors.textTertiary }]}>
              M
            </Text>
            <Text style={[styles.dayLabel, { color: colors.textTertiary }]}>
              T
            </Text>
            <Text style={[styles.dayLabel, { color: colors.textTertiary }]}>
              W
            </Text>
            <Text style={[styles.dayLabel, { color: colors.textTertiary }]}>
              T
            </Text>
            <Text style={[styles.dayLabel, { color: colors.textTertiary }]}>
              F
            </Text>
            <Text style={[styles.dayLabel, { color: colors.textTertiary }]}>
              S
            </Text>
          </View>

          {/* Grid */}
          <View style={styles.grid}>
            {weeks.map((week, weekIndex) => (
              <View key={weekIndex} style={styles.week}>
                {week.map((day, dayIndex) => {
                  const isFuture = day.date > today;
                  const isToday = isSameDay(day.date, today);

                  return (
                    <Pressable
                      key={dayIndex}
                      onPress={() => handleDayPress(day)}
                      disabled={isFuture}
                      style={({ pressed }) => [
                        styles.cell,
                        {
                          backgroundColor: getCellColor(day),
                          opacity: isFuture ? 0.2 : getIntensity(day),
                          borderWidth: isToday ? 2 : 0,
                          borderColor: isToday ? colors.primary : "transparent",
                        },
                        pressed && !isFuture && styles.cellPressed,
                      ]}
                    />
                  );
                })}
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Legend */}
      <View style={styles.legend}>
        <Text style={[styles.legendLabel, { color: colors.textSecondary }]}>
          Less
        </Text>
        <View
          style={[
            styles.legendCell,
            { backgroundColor: colors.border, opacity: 0.15 },
          ]}
        />
        <View
          style={[
            styles.legendCell,
            { backgroundColor: colors.success, opacity: 0.5 },
          ]}
        />
        <View
          style={[
            styles.legendCell,
            { backgroundColor: colors.success, opacity: 0.7 },
          ]}
        />
        <View
          style={[
            styles.legendCell,
            { backgroundColor: colors.success, opacity: 1 },
          ]}
        />
        <Text style={[styles.legendLabel, { color: colors.textSecondary }]}>
          More
        </Text>
      </View>

      {/* Selected Day Info */}
      {selectedDay && (
        <Animated.View
          entering={FadeIn.duration(200)}
          style={[
            styles.selectedInfo,
            {
              backgroundColor: colors.primaryLight,
              borderColor: colors.primary,
            },
          ]}
        >
          <View style={styles.selectedInfoHeader}>
            <Ionicons
              name={
                selectedDay.status === "done"
                  ? "checkmark-circle"
                  : selectedDay.status === "skipped"
                    ? "close-circle"
                    : "ellipse-outline"
              }
              size={20}
              color={
                selectedDay.status === "done"
                  ? colors.success
                  : selectedDay.status === "skipped"
                    ? colors.warning
                    : colors.textSecondary
              }
            />
            <Text
              style={[styles.selectedInfoDate, { color: colors.primaryDark }]}
            >
              {format(selectedDay.date, "MMM d, yyyy")}
            </Text>
            <Pressable onPress={() => setSelectedDay(null)}>
              <Ionicons name="close" size={18} color={colors.primaryDark} />
            </Pressable>
          </View>
          <Text
            style={[styles.selectedInfoStatus, { color: colors.primaryDark }]}
          >
            {selectedDay.status === "done"
              ? "Completed ✓"
              : selectedDay.status === "skipped"
                ? "Skipped"
                : "No activity"}
          </Text>
        </Animated.View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  statsRow: {
    flexDirection: "row",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  statItem: {
    flex: 1,
    alignItems: "center",
  },
  statDivider: {
    width: 1,
    backgroundColor: "#e5e7eb",
    marginHorizontal: 8,
  },
  statValue: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  scrollContent: {
    paddingRight: 20,
  },
  heatmapContainer: {
    flexDirection: "row",
  },
  dayLabels: {
    marginRight: 8,
    justifyContent: "space-around",
    paddingVertical: 2,
  },
  dayLabel: {
    fontSize: 10,
    height: 14,
    lineHeight: 14,
    fontWeight: "600",
  },
  grid: {
    flexDirection: "row",
    gap: 3,
  },
  week: {
    gap: 3,
  },
  cell: {
    width: 14,
    height: 14,
    borderRadius: 3,
  },
  cellPressed: {
    transform: [{ scale: 1.2 }],
  },
  legend: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 4,
    marginTop: 16,
  },
  legendLabel: {
    fontSize: 11,
    marginHorizontal: 4,
  },
  legendCell: {
    width: 12,
    height: 12,
    borderRadius: 2,
  },
  selectedInfo: {
    marginTop: 16,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  selectedInfoHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 4,
  },
  selectedInfoDate: {
    flex: 1,
    fontSize: 14,
    fontWeight: "600",
  },
  selectedInfoStatus: {
    fontSize: 13,
    fontWeight: "500",
  },
});
