/**
 * Edit Habit Screen
 * Allow users to modify or delete habits
 */

import { NotificationSettings } from "@/components/habits/notification-settings";
import { useThemeColors } from "@/hooks/use-theme-colors";
import { getDefaultTargetDays } from "@/lib/habit-logic";
import { useHabitStore } from "@/lib/stores/habit-store";
import type { HabitCategory, HabitReminder, HabitType } from "@/types/habit";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function EditHabitScreen() {
  const router = useRouter();
  const { colors, isDark } = useThemeColors();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { habits, updateHabit, deleteHabit } = useHabitStore();

  const habit = habits.find((h) => h.id === id);

  const [name, setName] = useState(habit?.name || "");
  const [type, setType] = useState<HabitType>(habit?.type || "build");
  const [category, setCategory] = useState<HabitCategory>(
    habit?.category || "simple",
  );
  const [customTargetDays, setCustomTargetDays] = useState<string>(
    habit?.targetDays?.toString() || "",
  );
  const [isActive, setIsActive] = useState(habit?.isActive ?? true);
  const [reminder, setReminder] = useState<HabitReminder | undefined>(
    habit?.reminder,
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!habit) {
      Alert.alert("Error", "Habit not found");
      router.back();
    }
  }, [habit]);

  if (!habit) return null;

  const targetConfig = getDefaultTargetDays(type, category);
  const finalTargetDays = customTargetDays
    ? parseInt(customTargetDays, 10)
    : targetConfig.targetDays;

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert("Name Required", "Please enter a habit name");
      return;
    }

    if (finalTargetDays < 1 || finalTargetDays > 365) {
      Alert.alert(
        "Invalid Target Days",
        "Please enter a value between 1 and 365 days",
      );
      return;
    }

    setIsSubmitting(true);

    try {
      await updateHabit(habit.id, {
        name: name.trim(),
        type,
        category,
        targetDays: finalTargetDays,
        isActive,
        reminder,
      });

      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }

      router.back();
    } catch (error) {
      Alert.alert("Error", "Failed to update habit. Please try again.");
      setIsSubmitting(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      "Delete Habit",
      `Are you sure you want to delete "${habit.name}"? This will also delete all check-in history for this habit.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteHabit(habit.id);
              if (Platform.OS !== "web") {
                Haptics.notificationAsync(
                  Haptics.NotificationFeedbackType.Success,
                );
              }
              router.back();
            } catch (error) {
              Alert.alert("Error", "Failed to delete habit. Please try again.");
            }
          },
        },
      ],
    );
  };

  const handleToggleActive = () => {
    Alert.alert(
      isActive ? "Pause Habit" : "Resume Habit",
      isActive
        ? `Pausing "${habit.name}" will hide it from your daily view but keep all your progress.`
        : `Resume "${habit.name}"? It will appear in your daily view again.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: isActive ? "Pause" : "Resume",
          onPress: () => setIsActive(!isActive),
        },
      ],
    );
  };

  const buildCategories: {
    value: HabitCategory;
    label: string;
    icon: string;
  }[] = [
    { value: "simple", label: "Simple", icon: "🌱" },
    { value: "moderate", label: "Moderate", icon: "💪" },
    { value: "high", label: "High Effort", icon: "🔥" },
  ];

  const reduceCategories: {
    value: HabitCategory;
    label: string;
    icon: string;
  }[] = [
    { value: "distraction", label: "Distraction", icon: "📱" },
    { value: "compulsive", label: "Compulsive", icon: "🎯" },
  ];

  const categories = type === "build" ? buildCategories : reduceCategories;

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
      edges={["top"]}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <StatusBar style={isDark ? "light" : "dark"} />

        {/* Header */}
        <View
          style={[
            styles.header,
            { backgroundColor: colors.card, shadowColor: colors.text },
          ]}
        >
          <View style={styles.headerRow}>
            <Pressable
              onPress={() => router.back()}
              style={({ pressed }) => [
                styles.cancelButton,
                pressed && styles.pressed,
              ]}
            >
              <Text
                style={[styles.cancelText, { color: colors.textSecondary }]}
              >
                Cancel
              </Text>
            </Pressable>
            <Text style={styles.title}>Edit Habit</Text>
            <Pressable
              onPress={handleSave}
              disabled={isSubmitting}
              style={({ pressed }) => [
                styles.saveButton,
                pressed && styles.pressed,
                isSubmitting && styles.saveButtonDisabled,
              ]}
            >
              <Text
                style={[
                  styles.saveText,
                  { color: colors.primary },
                  isSubmitting && styles.saveTextDisabled,
                ]}
              >
                Save
              </Text>
            </Pressable>
          </View>
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Habit Name */}
          <View style={styles.section}>
            <Text style={[styles.label, { color: colors.text }]}>
              Habit Name *
            </Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="e.g., Morning meditation"
              placeholderTextColor={colors.textSecondary}
              style={[
                styles.input,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                  color: colors.text,
                },
              ]}
              maxLength={50}
            />
            <Text style={styles.hint}>{name.length}/50 characters</Text>
          </View>

          {/* Habit Type */}
          <View style={styles.section}>
            <Text style={[styles.label, { color: colors.text }]}>
              Habit Type *
            </Text>
            <View style={styles.typeRow}>
              <Pressable
                onPress={() => {
                  setType("build");
                  setCategory("simple");
                }}
                style={({ pressed }) => [
                  styles.typeCard,
                  { backgroundColor: colors.card, borderColor: colors.border },
                  type === "build" && {
                    backgroundColor: colors.cardSecondary,
                    borderColor: colors.primary,
                  },
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.emoji}>📈</Text>
                <Text
                  style={[
                    styles.typeTitle,
                    { color: colors.text },
                    type === "build" && { color: colors.primary },
                  ]}
                >
                  Build
                </Text>
                <Text
                  style={[styles.typeDesc, { color: colors.textSecondary }]}
                >
                  Develop positive habits
                </Text>
              </Pressable>

              <Pressable
                onPress={() => {
                  setType("reduce");
                  setCategory("distraction");
                }}
                style={({ pressed }) => [
                  styles.typeCard,
                  { backgroundColor: colors.card, borderColor: colors.border },
                  type === "reduce" && {
                    backgroundColor: colors.cardSecondary,
                    borderColor: colors.primary,
                  },
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.emoji}>📉</Text>
                <Text
                  style={[
                    styles.typeTitle,
                    { color: colors.text },
                    type === "reduce" && { color: colors.primary },
                  ]}
                >
                  Reduce
                </Text>
                <Text
                  style={[styles.typeDesc, { color: colors.textSecondary }]}
                >
                  Minimize distractions
                </Text>
              </Pressable>
            </View>
          </View>

          {/* Category/Effort Level */}
          <View style={styles.section}>
            <Text style={[styles.label, { color: colors.text }]}>
              {type === "build" ? "Effort Level *" : "Category *"}
            </Text>
            <View style={styles.categoryList}>
              {categories.map((cat) => (
                <Pressable
                  key={cat.value}
                  onPress={() => setCategory(cat.value)}
                  style={({ pressed }) => [
                    styles.categoryCard,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.border,
                    },
                    category === cat.value && {
                      backgroundColor: colors.cardSecondary,
                      borderColor: colors.primary,
                    },
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={styles.categoryEmoji}>{cat.icon}</Text>
                  <Text
                    style={[
                      styles.categoryLabel,
                      { color: colors.text },
                      category === cat.value && { color: colors.primary },
                    ]}
                  >
                    {cat.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Target Days */}
          <View style={styles.section}>
            <Text style={[styles.label, { color: colors.text }]}>
              Target Days
            </Text>
            <View style={styles.targetRow}>
              <View style={styles.targetInput}>
                <TextInput
                  value={customTargetDays || targetConfig.targetDays.toString()}
                  onChangeText={setCustomTargetDays}
                  keyboardType="number-pad"
                  placeholder={targetConfig.targetDays.toString()}
                  placeholderTextColor={colors.textSecondary}
                  style={[
                    styles.targetTextInput,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.border,
                      color: colors.text,
                    },
                  ]}
                />
              </View>
              <Text style={[styles.targetLabel, { color: colors.text }]}>
                days
              </Text>
            </View>
            <Text style={[styles.hint, { color: colors.textSecondary }]}>
              Recommended: {targetConfig.targetDays} days
            </Text>
          </View>

          {/* Notification Settings */}
          <NotificationSettings reminder={reminder} onChange={setReminder} />

          {/* Status Toggle */}
          <View style={styles.section}>
            <Text style={[styles.label, { color: colors.text }]}>Status</Text>
            <Pressable
              onPress={handleToggleActive}
              style={({ pressed }) => [
                styles.statusCard,
                {
                  backgroundColor: colors.card,
                  borderColor: isActive ? colors.primary : colors.border,
                },
                pressed && styles.pressed,
              ]}
            >
              <View style={styles.statusRow}>
                <Ionicons
                  name={isActive ? "play-circle" : "pause-circle"}
                  size={32}
                  color={isActive ? colors.primary : colors.textSecondary}
                />
                <View style={styles.statusTextContainer}>
                  <Text style={[styles.statusTitle, { color: colors.text }]}>
                    {isActive ? "Active" : "Paused"}
                  </Text>
                  <Text
                    style={[styles.statusDesc, { color: colors.textSecondary }]}
                  >
                    {isActive
                      ? "This habit appears in your daily view"
                      : "Hidden from daily view, but progress is saved"}
                  </Text>
                </View>
              </View>
            </Pressable>
          </View>

          {/* Delete Button */}
          <View style={[styles.dangerZone, { borderTopColor: colors.border }]}>
            <Text style={styles.dangerLabel}>Danger Zone</Text>
            <Pressable
              onPress={handleDelete}
              style={({ pressed }) => [
                styles.deleteButton,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.deleteButtonText}>Delete Habit</Text>
            </Pressable>
            <Text style={[styles.dangerHint, { color: colors.textSecondary }]}>
              This will permanently delete this habit and all its check-in
              history.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  cancelButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  cancelText: {
    fontSize: 17,
    color: "#6b7280",
  },
  saveButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  saveText: {
    fontSize: 17,
    color: "#10b981",
    fontWeight: "600",
  },
  saveButtonDisabled: {
    opacity: 0.5,
  },
  saveTextDisabled: {
    color: "#9ca3af",
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#111827",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 40,
  },
  section: {
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 8,
  },
  input: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    fontSize: 16,
    color: "#111827",
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  hint: {
    fontSize: 12,
    color: "#6b7280",
    marginTop: 4,
  },
  typeRow: {
    flexDirection: "row",
    gap: 12,
  },
  typeCard: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#e5e7eb",
    backgroundColor: "#ffffff",
  },
  typeCardSelected: {
    backgroundColor: "#f0fdf4",
    borderColor: "#10b981",
  },
  typeCardSelectedReduce: {
    backgroundColor: "#eff6ff",
    borderColor: "#3b82f6",
  },
  emoji: {
    fontSize: 28,
    marginBottom: 4,
  },
  typeTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#374151",
  },
  typeTitleSelected: {
    color: "#059669",
  },
  typeTitleSelectedReduce: {
    color: "#2563eb",
  },
  typeDesc: {
    fontSize: 12,
    color: "#6b7280",
  },
  categoryList: {
    gap: 12,
  },
  categoryCard: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#e5e7eb",
    backgroundColor: "#ffffff",
    flexDirection: "row",
    alignItems: "center",
  },
  categoryCardSelected: {
    backgroundColor: "#f0fdf4",
    borderColor: "#10b981",
  },
  categoryEmoji: {
    fontSize: 28,
    marginRight: 12,
  },
  categoryLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#374151",
  },
  categoryLabelSelected: {
    color: "#059669",
  },
  targetRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  targetInput: {
    flex: 1,
  },
  targetTextInput: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    fontSize: 16,
    color: "#111827",
    borderWidth: 1,
    borderColor: "#e5e7eb",
    textAlign: "center",
  },
  targetLabel: {
    fontSize: 16,
    color: "#4b5563",
  },
  statusCard: {
    padding: 16,
    borderRadius: 12,
    backgroundColor: "#ffffff",
    borderWidth: 2,
    borderColor: "#10b981",
  },
  statusCardInactive: {
    backgroundColor: "#f9fafb",
    borderColor: "#e5e7eb",
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  statusEmoji: {
    fontSize: 32,
    marginRight: 16,
  },
  statusTextContainer: {
    flex: 1,
  },
  statusTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111827",
    marginBottom: 4,
  },
  statusDesc: {
    fontSize: 13,
    color: "#6b7280",
  },
  dangerZone: {
    marginTop: 32,
    paddingTop: 32,
    borderTopWidth: 1,
    borderTopColor: "#e5e7eb",
  },
  dangerLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#dc2626",
    marginBottom: 12,
  },
  deleteButton: {
    padding: 16,
    borderRadius: 12,
    backgroundColor: "#fee2e2",
    borderWidth: 2,
    borderColor: "#dc2626",
    alignItems: "center",
  },
  deleteButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#dc2626",
  },
  dangerHint: {
    fontSize: 12,
    color: "#6b7280",
    marginTop: 8,
    textAlign: "center",
  },
  pressed: {
    opacity: 0.7,
  },
});
