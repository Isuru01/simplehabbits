/**
 * Create Habit Screen
 * Guided form with science-based defaults
 */

import { NotificationSettings } from "@/components/habits/notification-settings";
import { useThemeColors } from "@/hooks/use-theme-colors";
import { getDefaultTargetDays } from "@/lib/habit-logic";
import { useHabitStore } from "@/lib/stores/habit-store";
import type { HabitCategory, HabitReminder, HabitType } from "@/types/habit";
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

export default function CreateHabitScreen() {
  const router = useRouter();
  const { colors, isDark } = useThemeColors();
  const params = useLocalSearchParams<{
    templateId?: string;
    name?: string;
    type?: string;
    category?: string;
    targetDays?: string;
  }>();
  const createHabit = useHabitStore((state) => state.createHabit);

  const [name, setName] = useState("");
  const [type, setType] = useState<HabitType>("build");
  const [category, setCategory] = useState<HabitCategory>("simple");
  const [customTargetDays, setCustomTargetDays] = useState<string>("");
  const [reminder, setReminder] = useState<HabitReminder | undefined>(
    undefined,
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Pre-fill from template if provided
  useEffect(() => {
    if (params.name) setName(params.name);
    if (params.type) setType(params.type as HabitType);
    if (params.category) setCategory(params.category as HabitCategory);
    if (params.targetDays) setCustomTargetDays(params.targetDays);
  }, [params]);

  const targetConfig = getDefaultTargetDays(type, category);
  const finalTargetDays = customTargetDays
    ? parseInt(customTargetDays, 10)
    : targetConfig.targetDays;

  const handleSubmit = async () => {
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
      await createHabit({
        name: name.trim(),
        type,
        category,
        targetDays: finalTargetDays,
        reminder,
      });

      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }

      router.back();
    } catch (error) {
      Alert.alert("Error", "Failed to create habit. Please try again.");
      setIsSubmitting(false);
    }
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
            <Text style={[styles.title, { color: colors.text }]}>
              Create Habit
            </Text>
            <View style={{ width: 60 }} />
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
              autoFocus
            />
            <Text style={[styles.hint, { color: colors.textSecondary }]}>
              {name.length}/50 characters
            </Text>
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
                  setCustomTargetDays("");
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
                  setCustomTargetDays("");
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
                  onPress={() => {
                    setCategory(cat.value);
                    setCustomTargetDays("");
                  }}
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
            <View
              style={[
                styles.infoBox,
                {
                  backgroundColor: colors.cardSecondary,
                  borderColor: colors.border,
                },
              ]}
            >
              <Text style={[styles.infoTitle, { color: colors.text }]}>
                📊 Science-based estimate
              </Text>
              <Text style={[styles.infoText, { color: colors.textSecondary }]}>
                Based on behavioral research, habits like this typically form in{" "}
                <Text style={styles.infoTextBold}>
                  {targetConfig.range[0]}–{targetConfig.range[1]} days
                </Text>
                . This is an estimate—adjust as needed for your journey.
              </Text>
            </View>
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

          {/* Info Box */}
          <View
            style={[
              styles.tipBox,
              {
                backgroundColor: colors.cardSecondary,
                borderColor: colors.border,
              },
            ]}
          >
            <Text style={[styles.tipText, { color: colors.textSecondary }]}>
              💡{" "}
              <Text style={[styles.tipTextBold, { color: colors.text }]}>
                Tip:
              </Text>{" "}
              Focus on consistency over perfection. We'll help you stay on track
              with gentle reminders, not streak-shaming.
            </Text>
          </View>
        </ScrollView>

        {/* Footer Button */}
        <View
          style={[
            styles.footer,
            { backgroundColor: colors.card, shadowColor: colors.text },
          ]}
        >
          <Pressable
            onPress={handleSubmit}
            disabled={isSubmitting || !name.trim()}
            style={({ pressed }) => [
              styles.submitButton,
              { backgroundColor: colors.primary },
              (isSubmitting || !name.trim()) && styles.submitButtonDisabled,
              pressed &&
                !isSubmitting &&
                name.trim() &&
                styles.submitButtonPressed,
            ]}
          >
            <Text style={[styles.submitText, { color: "#ffffff" }]}>
              {isSubmitting ? "Creating..." : "Create Habit"}
            </Text>
          </Pressable>
        </View>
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
    fontSize: 18,
    color: "#10b981",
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
  infoBox: {
    backgroundColor: "#eff6ff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  infoTitle: {
    fontSize: 14,
    color: "#1e3a8a",
    marginBottom: 8,
  },
  infoText: {
    fontSize: 12,
    color: "#1d4ed8",
  },
  infoTextBold: {
    fontWeight: "600",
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
  tipBox: {
    backgroundColor: "#f3f4f6",
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },
  tipText: {
    fontSize: 12,
    color: "#4b5563",
  },
  tipTextBold: {
    fontWeight: "600",
  },
  footer: {
    backgroundColor: "#ffffff",
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: "#e5e7eb",
  },
  submitButton: {
    paddingVertical: 16,
    borderRadius: 999,
    alignItems: "center",
    backgroundColor: "#10b981",
  },
  submitButtonDisabled: {
    backgroundColor: "#d1d5db",
  },
  submitButtonPressed: {
    backgroundColor: "#059669",
  },
  submitText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "600",
  },
  pressed: {
    opacity: 0.5,
  },
});
