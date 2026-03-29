/**
 * Today / Home Screen (Index)
 * Daily hub for habit check-ins
 */

import { HabitCard } from "@/components/habits/habit-card";
import { WeeklyOverview } from "@/components/progress/weekly-overview";
import { Celebration } from "@/components/ui/celebration";
import { EmptyState } from "@/components/ui/empty-state";
import { useThemeColors } from "@/hooks/use-theme-colors";
import { formatDisplayDate, getTodayDate } from "@/lib/habit-logic";
import { useHabitStore } from "@/lib/stores/habit-store";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useEffect } from "react";
import {
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import Animated, {
  FadeIn,
  FadeInDown,
  FadeInUp,
} from "react-native-reanimated";

export default function TodayScreen() {
  const router = useRouter();
  const { colors, isDark } = useThemeColors();
  const { habits, loadData, checkIn, isLoading, getTodayHabits, userProfile } =
    useHabitStore();
  const todayHabits = React.useMemo(() => getTodayHabits(), [habits]);

  const [refreshing, setRefreshing] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [filter, setFilter] = React.useState<"all" | "pending" | "completed">(
    "all",
  );
  const [sortBy, setSortBy] = React.useState<
    "default" | "alphabetical" | "progress" | "category"
  >("default");
  const [showCompleted, setShowCompleted] = React.useState(true);
  const [showFilterModal, setShowFilterModal] = React.useState(false);
  const [showCelebration, setShowCelebration] = React.useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const completedCount = todayHabits.filter(
    (h) => h.todayLog?.status === "done",
  ).length;
  const totalCount = todayHabits.length;

  // Get greeting based on time of day
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  const greeting = userProfile?.name
    ? `${getGreeting()}, ${userProfile.name}!`
    : getGreeting();

  // Trigger celebration when all habits are completed
  useEffect(() => {
    if (totalCount > 0 && completedCount === totalCount && completedCount > 0) {
      setShowCelebration(true);
      const timer = setTimeout(() => setShowCelebration(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [completedCount, totalCount]);

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, [loadData]);

  const handleCheckIn = async (
    habitId: string,
    status: "done" | "skipped",
    notes?: string,
  ) => {
    try {
      await checkIn(habitId, status, notes);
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
    // Navigate to Progress tab with selected habit
    router.push({
      pathname: "/(tabs)/progress",
      params: { habitId },
    } as any);
  };

  const handleBrowseTemplates = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    router.push("/templates" as any);
  };

  // Filter habits based on status
  const filteredHabits = React.useMemo(() => {
    let filtered = todayHabits;

    // Apply search filter
    if (searchQuery.trim()) {
      filtered = filtered.filter(
        (h) =>
          h.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          h.category.toLowerCase().includes(searchQuery.toLowerCase()),
      );
    }

    // Apply status filter
    if (filter === "pending") {
      filtered = filtered.filter(
        (h) => !h.todayLog || h.todayLog.status === "pending",
      );
    } else if (filter === "completed") {
      filtered = filtered.filter((h) => h.todayLog?.status === "done");
    }

    return filtered;
  }, [todayHabits, filter, searchQuery]);

  // Sort habits
  const sortedHabits = React.useMemo(() => {
    const habits = [...filteredHabits];

    switch (sortBy) {
      case "alphabetical":
        return habits.sort((a, b) => a.name.localeCompare(b.name));
      case "progress":
        return habits.sort((a, b) => {
          const progressA = a.progress?.completionPercentage || 0;
          const progressB = b.progress?.completionPercentage || 0;
          return progressB - progressA;
        });
      case "category":
        return habits.sort((a, b) => {
          if (a.type !== b.type) return a.type === "build" ? -1 : 1;
          return a.category.localeCompare(b.category);
        });
      default:
        return habits;
    }
  }, [filteredHabits, sortBy]);

  // Separate completed and pending
  const pendingHabits = sortedHabits.filter(
    (h) => !h.todayLog || h.todayLog.status !== "done",
  );
  const completedHabits = sortedHabits.filter(
    (h) => h.todayLog?.status === "done",
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style={isDark ? "light" : "dark"} />

      {/* Celebration Animation */}
      <Celebration show={showCelebration} />

      {/* Header */}
      <Animated.View
        entering={FadeInDown.duration(400)}
        style={[styles.header, { backgroundColor: colors.card }]}
      >
        <View style={styles.headerTop}>
          <View style={styles.headerLeft}>
            <Text style={[styles.title, { color: colors.text }]}>
              {greeting}
            </Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              {formatDisplayDate(getTodayDate())}
            </Text>
          </View>
          {userProfile?.goals && userProfile.goals.length > 0 && (
            <Animated.View entering={FadeIn.delay(500)}>
              <View
                style={[
                  styles.goalBadge,
                  { backgroundColor: colors.primary + "20" },
                ]}
              >
                <Ionicons name="trophy" size={16} color={colors.primary} />
                <Text
                  style={[styles.goalBadgeText, { color: colors.primary }]}
                  numberOfLines={1}
                >
                  {userProfile.goals.length} goal
                  {userProfile.goals.length !== 1 ? "s" : ""}
                </Text>
              </View>
            </Animated.View>
          )}
        </View>

        {/* Summary */}
        {totalCount > 0 && (
          <View
            style={[
              styles.summaryCard,
              { backgroundColor: colors.cardSecondary },
            ]}
          >
            <Text style={[styles.summaryText, { color: colors.textSecondary }]}>
              {completedCount === totalCount ? (
                <Text style={[styles.successText, { color: colors.success }]}>
                  🎉 All habits completed today!
                </Text>
              ) : (
                <Text>
                  <Text style={[styles.boldText, { color: colors.text }]}>
                    {completedCount} of {totalCount}
                  </Text>
                  <Text> habits completed</Text>
                </Text>
              )}
            </Text>
          </View>
        )}
      </Animated.View>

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
            description="Ready to build better habits? Create one from scratch or browse our templates."
            action={
              <View style={styles.emptyActions}>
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
                <Pressable
                  onPress={handleBrowseTemplates}
                  style={({ pressed }) => [
                    styles.templatesButton,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.primary,
                    },
                    pressed && styles.createButtonPressed,
                  ]}
                >
                  <View style={styles.templatesButtonContent}>
                    <Ionicons name="book" size={16} color={colors.primary} />
                    <Text
                      style={[
                        styles.templatesButtonText,
                        { color: colors.primary },
                      ]}
                    >
                      Browse Templates
                    </Text>
                  </View>
                </Pressable>
              </View>
            }
          />
        ) : (
          <>
            {/* Search and Quick Actions Bar */}
            <Animated.View
              entering={FadeInDown.duration(300).delay(100)}
              style={[
                styles.actionBar,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              {/* Search Input */}
              <View
                style={[
                  styles.searchContainer,
                  {
                    backgroundColor: colors.background,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Ionicons
                  name="search"
                  size={20}
                  color={colors.textSecondary}
                />
                <TextInput
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  placeholder="Search habits..."
                  placeholderTextColor={colors.textTertiary}
                  style={[styles.searchInput, { color: colors.text }]}
                />
                {searchQuery.length > 0 && (
                  <Pressable onPress={() => setSearchQuery("")}>
                    <Ionicons
                      name="close-circle"
                      size={20}
                      color={colors.textSecondary}
                    />
                  </Pressable>
                )}
              </View>

              {/* Quick Filter Toggle */}
              <View style={styles.quickFilters}>
                <Pressable
                  onPress={() =>
                    setFilter(filter === "pending" ? "all" : "pending")
                  }
                  style={({ pressed }) => [
                    styles.quickFilterChip,
                    {
                      backgroundColor:
                        filter === "pending"
                          ? colors.primaryLight
                          : colors.cardSecondary,
                      borderColor:
                        filter === "pending" ? colors.primary : colors.border,
                    },
                    pressed && styles.quickFilterPressed,
                  ]}
                >
                  <Ionicons
                    name="time-outline"
                    size={16}
                    color={
                      filter === "pending"
                        ? colors.primaryDark
                        : colors.textSecondary
                    }
                  />
                  <Text
                    style={[
                      styles.quickFilterText,
                      {
                        color:
                          filter === "pending"
                            ? colors.primaryDark
                            : colors.textSecondary,
                      },
                    ]}
                  >
                    Pending
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => setShowFilterModal(true)}
                  style={({ pressed }) => [
                    styles.advancedButton,
                    {
                      backgroundColor: colors.cardSecondary,
                      borderColor: colors.border,
                    },
                    pressed && styles.quickFilterPressed,
                  ]}
                >
                  <Ionicons
                    name="options"
                    size={16}
                    color={colors.textSecondary}
                  />
                  <Text
                    style={[
                      styles.advancedButtonText,
                      { color: colors.textSecondary },
                    ]}
                  >
                    Sort
                  </Text>
                </Pressable>
              </View>
            </Animated.View>

            {/* Weekly Overview Widget */}
            <Animated.View
              entering={FadeInUp.duration(400).delay(200)}
              style={styles.section}
            >
              <WeeklyOverview />
            </Animated.View>

            {/* Pending Habits Section */}
            {(filter === "all" || filter === "pending") &&
              pendingHabits.length > 0 && (
                <Animated.View
                  entering={FadeIn.duration(400).delay(300)}
                  style={styles.section}
                >
                  {filter === "all" && (
                    <View style={styles.sectionHeaderRow}>
                      <View
                        style={[
                          styles.sectionDivider,
                          { backgroundColor: colors.border },
                        ]}
                      />
                      <Text
                        style={[
                          styles.sectionTitle,
                          { color: colors.textSecondary },
                        ]}
                      >
                        PENDING ({pendingHabits.length})
                      </Text>
                      <View
                        style={[
                          styles.sectionDivider,
                          { backgroundColor: colors.border },
                        ]}
                      />
                    </View>
                  )}
                  {pendingHabits.map((habit, index) => (
                    <HabitCard
                      key={habit.id}
                      habit={habit}
                      onCheckIn={(status, notes) =>
                        handleCheckIn(habit.id, status, notes)
                      }
                      onPress={() => handleHabitPress(habit.id)}
                      index={index}
                    />
                  ))}
                </Animated.View>
              )}

            {/* Completed Habits - Collapsible Section */}
            {(filter === "all" || filter === "completed") &&
              completedHabits.length > 0 && (
                <Animated.View
                  entering={FadeIn.duration(400).delay(400)}
                  style={styles.section}
                >
                  {filter === "all" && (
                    <Pressable
                      onPress={() => setShowCompleted(!showCompleted)}
                      style={({ pressed }) => [
                        styles.sectionHeaderRow,
                        pressed && styles.sectionHeaderPressed,
                      ]}
                    >
                      <View
                        style={[
                          styles.sectionDivider,
                          { backgroundColor: colors.border },
                        ]}
                      />
                      <View style={styles.sectionTitleContainer}>
                        <Text
                          style={[
                            styles.sectionTitle,
                            { color: colors.textSecondary },
                          ]}
                        >
                          COMPLETED ({completedHabits.length})
                        </Text>
                        <Ionicons
                          name={showCompleted ? "chevron-up" : "chevron-down"}
                          size={16}
                          color={colors.textSecondary}
                        />
                      </View>
                      <View
                        style={[
                          styles.sectionDivider,
                          { backgroundColor: colors.border },
                        ]}
                      />
                    </Pressable>
                  )}
                  {(showCompleted || filter === "completed") &&
                    completedHabits.map((habit, index) => (
                      <HabitCard
                        key={habit.id}
                        habit={habit}
                        onCheckIn={(status, notes) =>
                          handleCheckIn(habit.id, status, notes)
                        }
                        onPress={() => handleHabitPress(habit.id)}
                        index={index}
                      />
                    ))}
                </Animated.View>
              )}

            {/* Advanced Filter Modal */}
            <Modal
              visible={showFilterModal}
              animationType="fade"
              transparent={true}
              onRequestClose={() => setShowFilterModal(false)}
            >
              <Animated.View
                entering={FadeIn.duration(200)}
                style={styles.modalOverlay}
              >
                <Pressable
                  style={styles.modalBackdrop}
                  onPress={() => setShowFilterModal(false)}
                />
                <Animated.View
                  entering={FadeInDown.duration(300).springify()}
                  style={[
                    styles.modalContent,
                    { backgroundColor: colors.card },
                  ]}
                >
                  <View style={styles.modalHeader}>
                    <Text style={[styles.modalTitle, { color: colors.text }]}>
                      Sort & Filter
                    </Text>
                    <Pressable onPress={() => setShowFilterModal(false)}>
                      <Ionicons
                        name="close"
                        size={24}
                        color={colors.textSecondary}
                      />
                    </Pressable>
                  </View>

                  <ScrollView
                    style={styles.modalScrollView}
                    showsVerticalScrollIndicator={true}
                    bounces={true}
                    scrollEventThrottle={16}
                  >
                    <View style={styles.modalSection}>
                      <Text
                        style={[
                          styles.modalSectionTitle,
                          { color: colors.textSecondary },
                        ]}
                      >
                        Filter by Status
                      </Text>
                      <View style={styles.modalOptions}>
                        {[
                          { value: "all", label: "All Habits", icon: "apps" },
                          {
                            value: "pending",
                            label: "Pending Only",
                            icon: "time-outline",
                          },
                          {
                            value: "completed",
                            label: "Completed Only",
                            icon: "checkmark-circle",
                          },
                        ].map((option) => (
                          <Pressable
                            key={option.value}
                            onPress={() => {
                              setFilter(option.value as any);
                              setShowFilterModal(false);
                            }}
                            style={({ pressed }) => [
                              styles.modalOption,
                              {
                                backgroundColor:
                                  filter === option.value
                                    ? colors.primaryLight
                                    : colors.cardSecondary,
                                borderColor:
                                  filter === option.value
                                    ? colors.primary
                                    : colors.border,
                              },
                              pressed && styles.modalOptionPressed,
                            ]}
                          >
                            <Ionicons
                              name={option.icon as any}
                              size={20}
                              color={
                                filter === option.value
                                  ? colors.primaryDark
                                  : colors.textSecondary
                              }
                            />
                            <Text
                              style={[
                                styles.modalOptionText,
                                {
                                  color:
                                    filter === option.value
                                      ? colors.primaryDark
                                      : colors.text,
                                },
                              ]}
                            >
                              {option.label}
                            </Text>
                            {filter === option.value && (
                              <Ionicons
                                name="checkmark"
                                size={20}
                                color={colors.primaryDark}
                              />
                            )}
                          </Pressable>
                        ))}
                      </View>
                    </View>

                    <View style={styles.modalSection}>
                      <Text
                        style={[
                          styles.modalSectionTitle,
                          { color: colors.textSecondary },
                        ]}
                      >
                        Sort Order
                      </Text>
                      <View style={styles.modalOptions}>
                        {[
                          {
                            value: "default",
                            label: "Default Order",
                            icon: "list",
                            desc: "As you created them",
                          },
                          {
                            value: "alphabetical",
                            label: "Alphabetical",
                            icon: "text",
                            desc: "A to Z by name",
                          },
                          {
                            value: "progress",
                            label: "By Progress",
                            icon: "trending-up",
                            desc: "Highest completion first",
                          },
                          {
                            value: "category",
                            label: "By Category",
                            icon: "folder",
                            desc: "Grouped by type",
                          },
                        ].map((option) => (
                          <Pressable
                            key={option.value}
                            onPress={() => {
                              setSortBy(option.value as any);
                              setShowFilterModal(false);
                            }}
                            style={({ pressed }) => [
                              styles.modalOption,
                              {
                                backgroundColor:
                                  sortBy === option.value
                                    ? colors.primaryLight
                                    : colors.cardSecondary,
                                borderColor:
                                  sortBy === option.value
                                    ? colors.primary
                                    : colors.border,
                              },
                              pressed && styles.modalOptionPressed,
                            ]}
                          >
                            <View style={styles.modalOptionIcon}>
                              <Ionicons
                                name={option.icon as any}
                                size={20}
                                color={
                                  sortBy === option.value
                                    ? colors.primaryDark
                                    : colors.textSecondary
                                }
                              />
                            </View>
                            <View style={styles.modalOptionContent}>
                              <Text
                                style={[
                                  styles.modalOptionText,
                                  {
                                    color:
                                      sortBy === option.value
                                        ? colors.primaryDark
                                        : colors.text,
                                  },
                                ]}
                              >
                                {option.label}
                              </Text>
                              <Text
                                style={[
                                  styles.modalOptionDesc,
                                  { color: colors.textSecondary },
                                ]}
                              >
                                {option.desc}
                              </Text>
                            </View>
                            {sortBy === option.value && (
                              <Ionicons
                                name="checkmark"
                                size={20}
                                color={colors.primaryDark}
                              />
                            )}
                          </Pressable>
                        ))}
                      </View>
                    </View>
                  </ScrollView>
                </Animated.View>
              </Animated.View>
            </Modal>

            {/* Add New Habit Button */}
            <Animated.View
              entering={FadeInUp.duration(400).delay(500)}
              style={styles.addButtonsContainer}
            >
              \n{" "}
              <Pressable
                onPress={handleCreateHabit}
                style={({ pressed }) => [
                  styles.addButton,
                  { backgroundColor: colors.card, borderColor: colors.border },
                  pressed && styles.addButtonPressed,
                ]}
              >
                <Ionicons
                  name="add-circle-outline"
                  size={24}
                  color={colors.textSecondary}
                />
                <Text
                  style={[
                    styles.addButtonText,
                    { color: colors.textSecondary },
                  ]}
                >
                  Add New Habit
                </Text>
              </Pressable>
              <Pressable
                onPress={handleBrowseTemplates}
                style={({ pressed }) => [
                  styles.templatesButtonSmall,
                  {
                    backgroundColor: colors.primaryLight,
                    borderColor: colors.primary,
                  },
                  pressed && styles.addButtonPressed,
                ]}
              >
                <Ionicons
                  name="book-outline"
                  size={18}
                  color={colors.primaryDark}
                />
                <Text
                  style={[
                    styles.templatesButtonSmallText,
                    { color: colors.primaryDark },
                  ]}
                >
                  {" "}
                  Browse Templates
                </Text>
              </Pressable>
            </Animated.View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f9fafb",
  },
  header: {
    backgroundColor: "#ffffff",
    paddingTop: 48,
    paddingBottom: 16,
    paddingHorizontal: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  headerLeft: {
    flex: 1,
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
  goalBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    marginLeft: 8,
  },
  goalBadgeText: {
    fontSize: 13,
    fontWeight: "600",
  },
  summaryCard: {
    marginTop: 16,
    backgroundColor: "#f9fafb",
    borderRadius: 12,
    padding: 16,
  },
  summaryText: {
    fontSize: 14,
    color: "#6b7280",
  },
  boldText: {
    fontWeight: "600",
    color: "#111827",
  },
  successText: {
    fontWeight: "600",
    color: "#10b981",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 32,
  },
  emptyActions: {
    gap: 12,
    width: "100%",
  },
  createButton: {
    backgroundColor: "#10b981",
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 999,
    alignItems: "center",
  },
  createButtonPressed: {
    opacity: 0.8,
  },
  createButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "600",
  },
  templatesButton: {
    backgroundColor: "#ffffff",
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 999,
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#10b981",
  },
  templatesButtonContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  templatesButtonText: {
    color: "#10b981",
    fontSize: 16,
    fontWeight: "600",
  },
  addButtonsContainer: {
    gap: 16,
    marginTop: 16,
    marginBottom: 40,
  },
  addButton: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 24,
    alignItems: "center",
    borderWidth: 2,
    borderStyle: "dashed",
    borderColor: "#d1d5db",
  },
  addButtonPressed: {
    opacity: 0.7,
  },
  addButtonIcon: {
    fontSize: 36,
    marginBottom: 8,
  },
  addButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#4b5563",
  },
  templatesButtonSmall: {
    backgroundColor: "#f0fdf4",
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#10b981",
  },
  templatesButtonSmallText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#059669",
  },
  // New improved UI styles
  actionBar: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f9fafb",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: "#111827",
  },
  quickFilters: {
    flexDirection: "row",
    gap: 8,
  },
  quickFilterChip: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1.5,
  },
  quickFilterPressed: {
    opacity: 0.7,
  },
  quickFilterText: {
    fontSize: 13,
    fontWeight: "600",
  },
  advancedButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
    borderWidth: 1,
  },
  advancedButtonText: {
    fontSize: 13,
    fontWeight: "600",
  },
  section: {
    marginBottom: 20,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
    gap: 12,
  },
  sectionDivider: {
    flex: 1,
    height: 1,
    backgroundColor: "#e5e7eb",
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 1,
    color: "#9ca3af",
  },
  sectionTitleContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  sectionHeaderPressed: {
    opacity: 0.6,
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
  },
  modalBackdrop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  modalContent: {
    backgroundColor: "#ffffff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: "85%",
    paddingBottom: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 20,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 20,
  },
  modalScrollView: {
    paddingHorizontal: 24,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#111827",
  },
  modalSection: {
    marginTop: 24,
    marginBottom: 8,
  },
  modalSectionTitle: {
    fontSize: 12,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 1,
    color: "#6b7280",
    marginBottom: 12,
  },
  modalOptions: {
    gap: 10,
  },
  modalOption: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 12,
    gap: 12,
    borderWidth: 1.5,
  },
  modalOptionPressed: {
    opacity: 0.7,
  },
  modalOptionIcon: {
    width: 24,
  },
  modalOptionContent: {
    flex: 1,
  },
  modalOptionText: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 2,
  },
  modalOptionDesc: {
    fontSize: 13,
    color: "#6b7280",
  },
  // Legacy styles (can be removed later)
  controlsContainer: {
    display: "none",
  },
  filterSection: {
    display: "none",
  },
  sortSection: {
    display: "none",
  },
  controlLabel: {
    display: "none",
  },
  filterButtons: {
    display: "none",
  },
  filterButton: {
    display: "none",
  },
  filterButtonPressed: {
    display: "none",
  },
  filterButtonText: {
    display: "none",
  },
  sortButtons: {
    display: "none",
  },
  sortButton: {
    display: "none",
  },
  sortButtonText: {
    display: "none",
  },
  habitsSection: {
    marginBottom: 8,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    paddingHorizontal: 4,
  },
});
