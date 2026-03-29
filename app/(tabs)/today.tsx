/**
 * Today / Home Screen
 * Daily hub for habit check-ins
 */

import { HabitCard } from "@/components/habits/habit-card";
import { EmptyState } from "@/components/ui/empty-state";
import { formatDisplayDate, getTodayDate } from "@/lib/habit-logic";
import { useHabitStore } from "@/lib/stores/habit-store";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useEffect } from "react";
import {
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function TodayScreen() {
  const router = useRouter();
  const { habits, loadData, checkIn, isLoading, getTodayHabits } =
    useHabitStore();
  const todayHabits = React.useMemo(() => getTodayHabits(), [habits]);

  const [refreshing, setRefreshing] = React.useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, [loadData]);

  const handleCheckIn = async (habitId: string, status: "done" | "skipped") => {
    try {
      await checkIn(habitId, status);
      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    } catch (error) {
      console.error("Check-in failed:", error);
    }
  };

  const handleCreateHabit = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    router.push("/create-habit" as any);
  };

  const handleHabitPress = (habitId: string) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    router.push(`/edit-habit/${habitId}` as any);
  };

  const completedCount = todayHabits.filter(
    (h) => h.todayLog?.status === "done",
  ).length;
  const totalCount = todayHabits.length;

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <StatusBar style="auto" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Today</Text>
        <Text style={styles.subtitle}>{formatDisplayDate(getTodayDate())}</Text>

        {/* Summary */}
        {totalCount > 0 && (
          <View style={styles.summaryCard}>
            <Text style={styles.summaryText}>
              {completedCount === totalCount ? (
                <Text style={styles.summaryCompleted}>
                  🎉 All habits completed today!
                </Text>
              ) : (
                <>
                  <Text style={styles.summaryBold}>
                    {completedCount} of {totalCount}
                  </Text>{" "}
                  habits completed
                </>
              )}
            </Text>
          </View>
        )}
      </View>

      {/* Habits List */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {todayHabits.length === 0 ? (
          <EmptyState
            icon="🌱"
            title="No habits yet"
            description="Ready to build better habits? Tap the button below to create your first one."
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
        ) : (
          <>
            {todayHabits.map((habit) => (
              <HabitCard
                key={habit.id}
                habit={habit}
                onCheckIn={(status) => handleCheckIn(habit.id, status)}
                onPress={() => handleHabitPress(habit.id)}
              />
            ))}

            {/* Add New Habit Button */}
            <Pressable
              onPress={handleCreateHabit}
              style={({ pressed }) => [
                styles.addButton,
                pressed && styles.addButtonPressed,
              ]}
            >
              <Text style={styles.addButtonEmoji}>➕</Text>
              <Text style={styles.addButtonText}>Add New Habit</Text>
            </Pressable>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f9fafb",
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
  summaryCard: {
    marginTop: 16,
    backgroundColor: "#f9fafb",
    borderRadius: 12,
    padding: 16,
  },
  summaryText: {
    fontSize: 14,
    color: "#4b5563",
  },
  summaryCompleted: {
    fontWeight: "600",
    color: "#10b981",
  },
  summaryBold: {
    fontWeight: "600",
    color: "#111827",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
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
  addButton: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 24,
    marginBottom: 24,
    alignItems: "center",
    borderWidth: 2,
    borderStyle: "dashed",
    borderColor: "#d1d5db",
  },
  addButtonPressed: {
    transform: [{ scale: 0.98 }],
  },
  addButtonEmoji: {
    fontSize: 36,
    marginBottom: 8,
  },
  addButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#374151",
  },
});
