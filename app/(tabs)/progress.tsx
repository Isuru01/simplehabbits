/**
 * Progress Screen
 * Visualize habit progress with 7-day and 30-day views
 */

import { CalendarHeatmap } from "@/components/progress/calendar-heatmap";
import {
  HabitStrengthDisplay,
  StreakDisplay,
  YearlyOverviewDisplay,
} from "@/components/progress/enhanced-stats";
import { EmptyState } from "@/components/ui/empty-state";
import { useThemeColors } from "@/hooks/use-theme-colors";
import { formatDisplayDate, getTodayDate } from "@/lib/habit-logic";
import {
  calculateHabitStrength,
  calculateStreaks,
  calculateYearlyOverview,
} from "@/lib/statistics";
import { useHabitStore } from "@/lib/stores/habit-store";
import type { DailyLog } from "@/types/habit";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Circle } from "react-native-svg";

export default function ProgressScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { colors, isDark } = useThemeColors();
  const {
    habits,
    loadData,
    isLoading,
    getHabitProgress,
    getLogs,
    updateLogNotes,
  } = useHabitStore();
  const [selectedHabitId, setSelectedHabitId] = useState<string | null>(null);
  const [viewType, setViewType] = useState<
    "7day" | "30day" | "year" | "heatmap"
  >("7day");
  const [refreshing, setRefreshing] = useState(false);
  const [editingLogId, setEditingLogId] = useState<string | null>(null);
  const [editedNotes, setEditedNotes] = useState("");

  const activeHabits = habits.filter((h) => h.isActive);
  const selectedHabit = selectedHabitId
    ? activeHabits.find((h) => h.id === selectedHabitId)
    : activeHabits[0];

  useEffect(() => {
    loadData();
  }, []);

  // Set selected habit from route params or default to first
  useEffect(() => {
    if (params.habitId && typeof params.habitId === "string") {
      setSelectedHabitId(params.habitId);
    } else if (activeHabits.length > 0 && !selectedHabitId) {
      setSelectedHabitId(activeHabits[0].id);
    }
  }, [params.habitId, activeHabits.length]);

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, [loadData]);

  const handleCreateHabit = () => {
    router.push("/create-habit" as any);
  };

  const handleEditNote = (logId: string, currentNotes: string) => {
    setEditingLogId(logId);
    setEditedNotes(currentNotes);
  };

  const handleSaveNote = async (logId: string) => {
    try {
      await updateLogNotes(logId, editedNotes);
      setEditingLogId(null);
      setEditedNotes("");
    } catch (error) {
      console.error("Failed to update notes:", error);
    }
  };

  const handleCancelEdit = () => {
    setEditingLogId(null);
    setEditedNotes("");
  };

  if (activeHabits.length === 0) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusBar style={isDark ? "light" : "dark"} />
        <View style={[styles.header, { backgroundColor: colors.card }]}>
          <Text style={[styles.title, { color: colors.text }]}>Progress</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Track your habit journey
          </Text>
        </View>
        <View style={styles.emptyContainer}>
          <EmptyState
            icon="📊"
            title="No habits to track"
            description="Create your first habit to start tracking your progress."
            action={
              <Pressable
                onPress={handleCreateHabit}
                style={({ pressed }) => [
                  styles.createButton,
                  pressed && styles.createButtonPressed,
                ]}
              >
                <Text style={styles.createButtonText}>
                  Create Your First Habit
                </Text>
              </Pressable>
            }
          />
        </View>
      </View>
    );
  }

  if (!selectedHabit) return null;

  const progress = getHabitProgress(selectedHabit.id);
  const logs = getLogs(selectedHabit.id);

  // Get last 7 days
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - i));
    return date.toISOString().split("T")[0];
  });

  // Get last 30 days stats
  const last30Days = Array.from({ length: 30 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (29 - i));
    return date.toISOString().split("T")[0];
  });

  const last30DaysLogs = logs.filter((log: DailyLog) =>
    last30Days.includes(log.date),
  );
  const last30DaysCompleted = last30DaysLogs.filter(
    (log: DailyLog) => log.status === "done",
  ).length;
  const last30DaysRate =
    last30Days.length > 0 ? (last30DaysCompleted / last30Days.length) * 100 : 0;

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
      edges={["top"]}
    >
      <StatusBar style={isDark ? "light" : "dark"} />

      {/* Header with Habit Selector */}
      <View style={[styles.header, { backgroundColor: colors.card }]}>
        <Text style={[styles.title, { color: colors.text }]}>Progress</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          {formatDisplayDate(getTodayDate())}
        </Text>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.flex}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          keyboardShouldPersistTaps="handled"
        >
          {/* Habit Selector */}
          <View style={styles.section}>
            <Text style={[styles.sectionLabel, { color: colors.text }]}>
              Select Habit
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.habitScroll}
            >
              {activeHabits.map((habit) => (
                <Pressable
                  key={habit.id}
                  onPress={() => setSelectedHabitId(habit.id)}
                  style={({ pressed }) => [
                    styles.habitChip,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.border,
                    },
                    selectedHabit.id === habit.id && {
                      backgroundColor: colors.cardSecondary,
                      borderColor: colors.primary,
                    },
                    pressed && styles.habitChipPressed,
                  ]}
                >
                  <Text
                    style={[
                      styles.habitChipText,
                      { color: colors.textSecondary },
                      selectedHabit.id === habit.id && {
                        color: colors.primary,
                      },
                    ]}
                    numberOfLines={1}
                  >
                    {habit.name}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>

          {/* View Type Toggle */}
          <View style={styles.section}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.viewToggleScroll}
            >
              {[
                {
                  value: "7day" as const,
                  label: "7 Days",
                  icon: "calendar-outline",
                },
                { value: "30day" as const, label: "30 Days", icon: "calendar" },
                { value: "year" as const, label: "Year", icon: "stats-chart" },
                { value: "heatmap" as const, label: "Heatmap", icon: "grid" },
              ].map((option) => (
                <Pressable
                  key={option.value}
                  onPress={() => setViewType(option.value)}
                  style={({ pressed }) => [
                    styles.viewToggle,
                    {
                      backgroundColor: colors.cardSecondary,
                      borderColor: colors.border,
                    },
                    viewType === option.value && {
                      backgroundColor: colors.primary,
                      borderColor: colors.primary,
                    },
                    pressed && styles.viewTogglePressed,
                  ]}
                >
                  <Ionicons
                    name={option.icon as any}
                    size={18}
                    color={
                      viewType === option.value
                        ? "#ffffff"
                        : colors.textSecondary
                    }
                  />
                  <Text
                    style={[
                      styles.viewToggleText,
                      { color: colors.textSecondary },
                      viewType === option.value && { color: "#ffffff" },
                    ]}
                  >
                    {option.label}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>

          {/* Calendar Heatmap View */}
          {viewType === "heatmap" && selectedHabit && (
            <CalendarHeatmap logs={logs} monthsToShow={6} />
          )}

          {/* Yearly Overview with Enhanced Stats */}
          {viewType === "year" && selectedHabit && progress && (
            <>
              <StreakDisplay streaks={calculateStreaks(logs)} />
              <HabitStrengthDisplay
                strength={calculateHabitStrength(logs, selectedHabit)}
              />
              <YearlyOverviewDisplay
                overview={calculateYearlyOverview(logs, selectedHabit)}
              />
            </>
          )}

          {/* 7-Day and 30-Day Views */}
          {(viewType === "7day" || viewType === "30day") && (
            <>
              {/* Overall Progress */}
              {progress && (
                <View
                  style={[
                    styles.card,
                    { backgroundColor: colors.card, shadowColor: colors.text },
                  ]}
                >
                  <Text style={[styles.cardTitle, { color: colors.text }]}>
                    Overall Progress
                  </Text>
                  <View style={styles.progressContainer}>
                    <View style={styles.progressCircle}>
                      <CircularProgress
                        progress={progress.completionPercentage}
                        size={120}
                        strokeWidth={12}
                        colors={colors}
                      />
                    </View>
                    <View style={styles.progressStats}>
                      <View style={styles.statRow}>
                        <Text
                          style={[
                            styles.statLabel,
                            { color: colors.textSecondary },
                          ]}
                        >
                          Completed
                        </Text>
                        <Text
                          style={[styles.statValue, { color: colors.text }]}
                        >
                          {progress.completedDays} / {progress.totalDays} days
                        </Text>
                      </View>
                      <View style={styles.statRow}>
                        <Text
                          style={[
                            styles.statLabel,
                            { color: colors.textSecondary },
                          ]}
                        >
                          Current Streak
                        </Text>
                        <Text
                          style={[styles.statValue, { color: colors.text }]}
                        >
                          {progress.currentStreak} day
                          {progress.currentStreak !== 1 ? "s" : ""}
                        </Text>
                      </View>
                      <View style={styles.statRow}>
                        <Text
                          style={[
                            styles.statLabel,
                            { color: colors.textSecondary },
                          ]}
                        >
                          Progress
                        </Text>
                        <Text
                          style={[
                            styles.statValue,
                            styles.statValueHighlight,
                            { color: colors.primary },
                          ]}
                        >
                          {Math.round(progress.completionPercentage)}%
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>
              )}

              {/* Last 7 Days */}
              {viewType === "7day" && (
                <View
                  style={[
                    styles.card,
                    { backgroundColor: colors.card, shadowColor: colors.text },
                  ]}
                >
                  <Text style={[styles.cardTitle, { color: colors.text }]}>
                    Last 7 Days
                  </Text>
                  <View style={styles.weekView}>
                    {last7Days.map((date, index) => {
                      const log = logs.find((l: DailyLog) => l.date === date);
                      const dayName = [
                        "Sun",
                        "Mon",
                        "Tue",
                        "Wed",
                        "Thu",
                        "Fri",
                        "Sat",
                      ][new Date(date).getDay()];
                      const dayNumber = new Date(date).getDate();

                      return (
                        <View key={date} style={styles.dayColumn}>
                          <Text
                            style={[
                              styles.dayName,
                              { color: colors.textSecondary },
                            ]}
                          >
                            {dayName}
                          </Text>
                          <View
                            style={[
                              styles.dayDot,
                              log?.status === "done" && styles.dayDotDone,
                              log?.status === "skipped" && styles.dayDotSkipped,
                              !log && styles.dayDotPending,
                            ]}
                          >
                            {log?.status === "done" && (
                              <Ionicons
                                name="checkmark"
                                size={12}
                                color="#ffffff"
                              />
                            )}
                            {log?.status === "skipped" && (
                              <Text style={styles.dayDotIcon}>—</Text>
                            )}
                          </View>
                          <Text
                            style={[
                              styles.dayNumber,
                              { color: colors.textSecondary },
                            ]}
                          >
                            {dayNumber}
                          </Text>
                        </View>
                      );
                    })}
                  </View>
                  <View
                    style={[
                      styles.weekSummary,
                      { backgroundColor: colors.cardSecondary },
                    ]}
                  >
                    <Text
                      style={[styles.weekSummaryText, { color: colors.text }]}
                    >
                      {
                        logs.filter(
                          (l: DailyLog) =>
                            last7Days.includes(l.date) && l.status === "done",
                        ).length
                      }{" "}
                      of {last7Days.length} days completed
                    </Text>
                  </View>
                </View>
              )}

              {/* Last 30 Days */}
              {viewType === "30day" && (
                <View
                  style={[
                    styles.card,
                    { backgroundColor: colors.card, shadowColor: colors.text },
                  ]}
                >
                  <Text style={[styles.cardTitle, { color: colors.text }]}>
                    Last 30 Days
                  </Text>
                  <View style={styles.statsGrid}>
                    <View
                      style={[
                        styles.statCard,
                        { backgroundColor: colors.cardSecondary },
                      ]}
                    >
                      <Text
                        style={[styles.statCardValue, { color: colors.text }]}
                      >
                        {last30DaysCompleted}
                      </Text>
                      <Text
                        style={[
                          styles.statCardLabel,
                          { color: colors.textSecondary },
                        ]}
                      >
                        Completed
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.statCard,
                        { backgroundColor: colors.cardSecondary },
                      ]}
                    >
                      <Text
                        style={[styles.statCardValue, { color: colors.text }]}
                      >
                        {Math.round(last30DaysRate)}%
                      </Text>
                      <Text
                        style={[
                          styles.statCardLabel,
                          { color: colors.textSecondary },
                        ]}
                      >
                        Success Rate
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.statCard,
                        { backgroundColor: colors.cardSecondary },
                      ]}
                    >
                      <View style={styles.trendIconContainer}>
                        {progress?.trend === "improving" && (
                          <Ionicons
                            name="trending-up"
                            size={32}
                            color={colors.success || "#22c55e"}
                          />
                        )}
                        {progress?.trend === "declining" && (
                          <Ionicons
                            name="trending-down"
                            size={32}
                            color={colors.error || "#ef4444"}
                          />
                        )}
                        {progress?.trend === "steady" && (
                          <Ionicons
                            name="remove"
                            size={32}
                            color={colors.textSecondary}
                          />
                        )}
                      </View>
                      <Text
                        style={[
                          styles.statCardLabel,
                          { color: colors.textSecondary },
                        ]}
                      >
                        Trend
                      </Text>
                    </View>
                  </View>
                </View>
              )}
            </>
          )}

          {/* Milestone & Encouragement */}
          {progress && progress.completionPercentage >= 25 && (
            <View
              style={[
                styles.card,
                { backgroundColor: colors.card, shadowColor: colors.text },
              ]}
            >
              <View style={styles.milestoneCard}>
                <Text style={styles.milestoneEmoji}>
                  {progress.completionPercentage >= 100
                    ? "🎉"
                    : progress.completionPercentage >= 75
                      ? "🔥"
                      : progress.completionPercentage >= 50
                        ? "💪"
                        : "🌟"}
                </Text>
                <Text style={styles.milestoneText}>
                  {progress.completionPercentage >= 100
                    ? "Amazing! You've completed your habit formation journey!"
                    : progress.completionPercentage >= 75
                      ? "You're in the home stretch! Keep going!"
                      : progress.completionPercentage >= 50
                        ? "Halfway there! You're doing great!"
                        : "Great start! Keep up the momentum!"}
                </Text>
              </View>
            </View>
          )}

          {/* Notes History */}
          {logs.filter((log) => log.notes && log.notes.trim()).length > 0 && (
            <View
              style={[
                styles.card,
                { backgroundColor: colors.card, shadowColor: colors.text },
              ]}
            >
              <View style={styles.notesHeader}>
                <Ionicons
                  name="chatbox-ellipses"
                  size={20}
                  color={colors.primary}
                />
                <Text style={[styles.cardTitle, { color: colors.text }]}>
                  Notes History
                </Text>
              </View>
              <View style={styles.notesList}>
                {logs
                  .filter((log) => log.notes && log.notes.trim())
                  .slice(0, 10)
                  .reverse()
                  .map((log) => (
                    <View
                      key={log.id}
                      style={[
                        styles.noteItem,
                        {
                          backgroundColor: colors.cardSecondary,
                          borderColor: colors.border,
                        },
                      ]}
                    >
                      <View style={styles.noteItemHeader}>
                        <View style={styles.noteItemHeaderLeft}>
                          <Ionicons
                            name={
                              log.status === "done"
                                ? "checkmark-circle"
                                : "close-circle"
                            }
                            size={16}
                            color={
                              log.status === "done"
                                ? colors.success
                                : colors.textTertiary
                            }
                          />
                          <Text
                            style={[
                              styles.noteDate,
                              { color: colors.textSecondary },
                            ]}
                          >
                            {formatDisplayDate(log.date)}
                          </Text>
                        </View>
                        <View style={styles.noteActions}>
                          <Text
                            style={[
                              styles.noteStatus,
                              {
                                color:
                                  log.status === "done"
                                    ? colors.success
                                    : colors.textTertiary,
                              },
                            ]}
                          >
                            {log.status === "done" ? "Done" : "Skipped"}
                          </Text>
                          {editingLogId !== log.id && (
                            <Pressable
                              onPress={() =>
                                handleEditNote(log.id, log.notes || "")
                              }
                              style={({ pressed }) => [
                                styles.editButton,
                                pressed && styles.editButtonPressed,
                              ]}
                            >
                              <Ionicons
                                name="pencil"
                                size={16}
                                color={colors.primary}
                              />
                            </Pressable>
                          )}
                        </View>
                      </View>

                      {editingLogId === log.id ? (
                        <View style={styles.editContainer}>
                          <TextInput
                            value={editedNotes}
                            onChangeText={setEditedNotes}
                            placeholder="Edit your note..."
                            placeholderTextColor={colors.textTertiary}
                            style={[
                              styles.editInput,
                              {
                                backgroundColor: colors.background,
                                color: colors.text,
                                borderColor: colors.border,
                              },
                            ]}
                            multiline
                            maxLength={200}
                            autoFocus
                          />
                          <View style={styles.editActions}>
                            <Pressable
                              onPress={() => handleSaveNote(log.id)}
                              style={({ pressed }) => [
                                styles.saveButton,
                                { backgroundColor: colors.primary },
                                pressed && styles.buttonPressed,
                              ]}
                            >
                              <Ionicons
                                name="checkmark"
                                size={16}
                                color="#ffffff"
                              />
                              <Text style={styles.saveButtonText}>Save</Text>
                            </Pressable>
                            <Pressable
                              onPress={handleCancelEdit}
                              style={({ pressed }) => [
                                styles.cancelEditButton,
                                { borderColor: colors.border },
                                pressed && styles.buttonPressed,
                              ]}
                            >
                              <Ionicons
                                name="close"
                                size={16}
                                color={colors.textSecondary}
                              />
                              <Text
                                style={[
                                  styles.cancelEditButtonText,
                                  { color: colors.textSecondary },
                                ]}
                              >
                                Cancel
                              </Text>
                            </Pressable>
                          </View>
                        </View>
                      ) : (
                        <Text style={[styles.noteText, { color: colors.text }]}>
                          {log.notes}
                        </Text>
                      )}
                    </View>
                  ))}
              </View>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// Circular Progress Component
function CircularProgress({
  progress,
  size,
  strokeWidth,
  colors,
}: {
  progress: number;
  size: number;
  strokeWidth: number;
  colors: any;
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDashoffset =
    circumference - (Math.min(progress, 100) / 100) * circumference;

  return (
    <View
      style={{
        width: size,
        height: size,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Svg
        width={size}
        height={size}
        style={{ transform: [{ rotate: "-90deg" }] }}
      >
        {/* Background circle */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={colors.border}
          strokeWidth={strokeWidth}
          fill="transparent"
        />
        {/* Progress circle */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={colors.primary}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          fill="transparent"
        />
      </Svg>
      <View
        style={{
          position: "absolute",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Text style={{ fontSize: 28, fontWeight: "bold", color: colors.text }}>
          {Math.round(progress)}%
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f9fafb",
  },
  flex: {
    flex: 1,
  },
  header: {
    backgroundColor: "#ffffff",
    paddingTop: 16,
    paddingBottom: 16,
    paddingHorizontal: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  title: {
    fontSize: 30,
    fontWeight: "bold",
    color: "#111827",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: "#6b7280",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  createButton: {
    backgroundColor: "#10b981",
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 999,
  },
  createButtonPressed: {
    transform: [{ scale: 0.95 }],
  },
  createButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "600",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 32,
  },
  section: {
    marginBottom: 16,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 8,
    marginLeft: 4,
  },
  habitScroll: {
    flexDirection: "row",
  },
  habitChip: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: "#ffffff",
    borderWidth: 2,
    borderColor: "#e5e7eb",
    marginRight: 8,
  },
  habitChipSelected: {
    backgroundColor: "#f0fdf4",
    borderColor: "#10b981",
  },
  habitChipPressed: {
    opacity: 0.7,
  },
  habitChipText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#6b7280",
  },
  habitChipTextSelected: {
    color: "#059669",
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 16,
  },
  progressContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  progressCircle: {
    marginRight: 24,
  },
  progressStats: {
    flex: 1,
  },
  statRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  statLabel: {
    fontSize: 14,
    color: "#6b7280",
  },
  statValue: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111827",
  },
  statValueHighlight: {
    color: "#10b981",
    fontSize: 18,
  },
  weekView: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  dayColumn: {
    alignItems: "center",
    flex: 1,
  },
  dayName: {
    fontSize: 12,
    color: "#6b7280",
    marginBottom: 8,
    fontWeight: "600",
  },
  dayDot: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  dayDotDone: {
    backgroundColor: "#10b981",
  },
  dayDotSkipped: {
    backgroundColor: "#fbbf24",
  },
  dayDotPending: {
    backgroundColor: "#e5e7eb",
  },
  dayDotIcon: {
    color: "#ffffff",
    fontSize: 18,
    fontWeight: "bold",
  },
  dayNumber: {
    fontSize: 12,
    color: "#9ca3af",
  },
  weekSummary: {
    backgroundColor: "#f9fafb",
    borderRadius: 8,
    padding: 12,
  },
  weekSummaryText: {
    fontSize: 14,
    color: "#4b5563",
    textAlign: "center",
  },
  statsGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  statCard: {
    flex: 1,
    alignItems: "center",
    padding: 16,
    backgroundColor: "#f9fafb",
    borderRadius: 12,
    marginHorizontal: 4,
  },
  statCardValue: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#111827",
    marginBottom: 4,
  },
  trendIconContainer: {
    marginBottom: 4,
  },
  statCardLabel: {
    fontSize: 12,
    color: "#6b7280",
    textAlign: "center",
  },
  milestoneCard: {
    alignItems: "center",
    padding: 16,
    backgroundColor: "#fef3c7",
    borderRadius: 12,
  },
  milestoneEmoji: {
    fontSize: 48,
    marginBottom: 8,
  },
  milestoneText: {
    fontSize: 16,
    color: "#92400e",
    textAlign: "center",
    fontWeight: "600",
  },
  notesHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 16,
    marginTop: -4,
  },
  notesList: {
    gap: 12,
  },
  noteItem: {
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  noteItemHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  noteItemHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  noteActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  editButton: {
    padding: 4,
  },
  editButtonPressed: {
    opacity: 0.5,
  },
  noteDate: {
    fontSize: 13,
    fontWeight: "600",
  },
  noteStatus: {
    fontSize: 12,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  noteText: {
    fontSize: 14,
    lineHeight: 20,
  },
  editContainer: {
    gap: 12,
  },
  editInput: {
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    borderWidth: 1,
    minHeight: 100,
    maxHeight: 150,
    textAlignVertical: "top",
  },
  editActions: {
    flexDirection: "row",
    gap: 8,
  },
  saveButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  saveButtonText: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "600",
  },
  cancelEditButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
  },
  cancelEditButtonText: {
    fontSize: 14,
    fontWeight: "600",
  },
  buttonPressed: {
    opacity: 0.7,
  },
  viewToggleScroll: {
    gap: 8,
  },
  viewToggle: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginRight: 8,
    borderWidth: 1,
  },
  viewToggleText: {
    fontSize: 14,
    fontWeight: "600",
  },
  viewTogglePressed: {
    opacity: 0.7,
  },
});
