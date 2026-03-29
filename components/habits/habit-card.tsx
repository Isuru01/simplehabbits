/**
 * HabitCard - Main habit display component
 * Shows habit info, progress, and check-in actions
 * Follows platform-specific design patterns
 */

import { useThemeColors } from "@/hooks/use-theme-colors";
import type { CheckInStatus, HabitWithLog } from "@/types/habit";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { CheckInButton } from "./check-in-button";
import { CheckInModal } from "./check-in-modal";
import { ProgressIndicator } from "./progress-indicator";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface HabitCardProps {
  habit: HabitWithLog;
  onCheckIn: (status: "done" | "skipped", notes?: string) => void;
  onPress?: () => void;
  index?: number;
}

export function HabitCard({
  habit,
  onCheckIn,
  onPress,
  index = 0,
}: HabitCardProps) {
  const { colors } = useThemeColors();
  const [modalVisible, setModalVisible] = useState(false);
  const [pendingStatus, setPendingStatus] = useState<CheckInStatus | null>(
    null,
  );

  const isCompleted = habit.todayLog?.status === "done";
  const isSkipped = habit.todayLog?.status === "skipped";
  const isPending = !habit.todayLog || habit.todayLog.status === "pending";
  const hasNotes = !!habit.todayLog?.notes;

  const handleCardPress = () => {
    if (onPress) {
      if (Platform.OS !== "web") {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
      onPress();
    }
  };

  const handleCheckInPress = (status: CheckInStatus) => {
    setPendingStatus(status);
    setModalVisible(true);
  };

  const handleModalCheckIn = (status: CheckInStatus, notes?: string) => {
    if (status === "done" || status === "skipped") {
      onCheckIn(status, notes);
    }
    setModalVisible(false);
    setPendingStatus(null);
  };

  const handleModalClose = () => {
    setModalVisible(false);
    setPendingStatus(null);
  };

  const getFeedbackBorderColor = () => {
    if (!habit.neverMissTwice) return null;

    switch (habit.neverMissTwice.level) {
      case "success":
        return "#10b981"; // green-500
      case "warning":
        return "#eab308"; // yellow-500
      case "alert":
        return "#f97316"; // orange-500
      default:
        return null;
    }
  };

  const feedbackBorderColor = getFeedbackBorderColor();

  return (
    <View
      style={{
        marginBottom: 24,
        backgroundColor: colors.card,
        borderColor: colors.border,
        borderWidth: 1,
        padding: 10,
        borderRadius: 16,
        shadowColor: colors.text,
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.1,
        shadowRadius: 1,
      }}
    >
      <CheckInModal
        visible={modalVisible}
        habitName={habit.name}
        currentStatus={habit.todayLog?.status}
        existingNotes={habit.todayLog?.notes}
        onCheckIn={handleModalCheckIn}
        onClose={handleModalClose}
      />

      <AnimatedPressable
        entering={FadeInDown.delay(index * 100).springify()}
        onPress={handleCardPress}
        disabled={!onPress}
        style={({ pressed }) => [
          {
            padding: 20,
            borderRadius: 16,
            backgroundColor: isCompleted ? colors.cardSecondary : "transparent",
          },
          feedbackBorderColor && {
            borderLeftWidth: 4,
            borderLeftColor: feedbackBorderColor,
          },
          onPress && pressed && { transform: [{ scale: 0.98 }], opacity: 0.9 },
        ]}
      >
        {/* Header */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 18,
          }}
        >
          <View style={styles.headerLeft}>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginBottom: 8,
              }}
            >
              <Text
                style={[
                  {
                    fontSize: 18,
                    fontWeight: "700",
                    flex: 1,
                    letterSpacing: -0.4,
                    color: colors.text,
                    textDecorationLine: isCompleted ? "line-through" : "none",
                  },
                ]}
                numberOfLines={1}
              >
                {habit.name}
              </Text>
              {hasNotes && (
                <Ionicons
                  name="document-text"
                  size={18}
                  color={colors.primary}
                  style={{ marginLeft: 8 }}
                />
              )}
            </View>
            <View style={styles.metaRow}>
              <Text style={styles.typeIcon}>
                {habit.type === "build" ? "📈" : "📉"}
              </Text>
              <Text
                style={[styles.progressText, { color: colors.textSecondary }]}
              >
                {habit.progress?.daysElapsed || 0}/{habit.targetDays} days
              </Text>
              {habit.progress && (
                <Text
                  style={[
                    styles.percentageText,
                    { color: colors.textTertiary },
                  ]}
                >
                  • {Math.round(habit.progress.completionPercentage)}%
                </Text>
              )}
            </View>
          </View>

          {/* Progress Circle */}
          {habit.progress && (
            <ProgressIndicator
              percentage={habit.progress.completionPercentage}
              size={60}
              strokeWidth={6}
              color={isCompleted ? colors.success : colors.secondary}
            />
          )}
        </View>

        {/* Notes Preview */}
        {hasNotes && habit.todayLog?.notes && (
          <View
            style={[
              styles.notesPreview,
              {
                backgroundColor: colors.cardSecondary,
                borderColor: colors.border,
              },
            ]}
          >
            <View style={styles.notesHeader}>
              <Ionicons
                name="chatbox-ellipses"
                size={16}
                color={colors.primary}
              />
              <Text
                style={[styles.notesLabel, { color: colors.textSecondary }]}
              >
                Today's Note
              </Text>
            </View>
            <Text
              style={[styles.notesText, { color: colors.text }]}
              numberOfLines={3}
            >
              {habit.todayLog.notes}
            </Text>
          </View>
        )}

        {/* Never Miss Twice Feedback - Condensed */}
        {habit.neverMissTwice && habit.neverMissTwice.consecutiveMisses > 0 && (
          <View
            style={[
              styles.feedbackBar,
              {
                backgroundColor:
                  habit.neverMissTwice.level === "alert"
                    ? colors.alertLight
                    : colors.warningLight,
              },
            ]}
          >
            <Text
              style={[
                styles.feedbackBarText,
                {
                  color:
                    habit.neverMissTwice.level === "alert"
                      ? colors.alertDark
                      : colors.warningDark,
                },
              ]}
            >
              {habit.neverMissTwice.level === "alert" ? "⚠️" : "💪"}{" "}
              {habit.neverMissTwice.message}
            </Text>
          </View>
        )}

        {/* Check-in Actions */}
        {!isCompleted && (
          <View style={styles.actions}>
            <View style={styles.actionButton}>
              <CheckInButton
                status={habit.todayLog?.status || "pending"}
                onPress={() => handleCheckInPress("done")}
                variant="done"
                disabled={isCompleted}
                hasNotes={hasNotes && habit.todayLog?.status === "done"}
              />
            </View>
            <View style={styles.actionButton}>
              <CheckInButton
                status={habit.todayLog?.status || "pending"}
                onPress={() => handleCheckInPress("skipped")}
                variant="skip"
                disabled={isCompleted}
                hasNotes={hasNotes && habit.todayLog?.status === "skipped"}
              />
            </View>
          </View>
        )}

        {/* Completed State */}
        {isCompleted && habit.progress && (
          <View
            style={[
              styles.completedBanner,
              { backgroundColor: colors.successLight },
            ]}
          >
            <Ionicons
              name="checkmark-circle"
              size={18}
              color={colors.successDark}
            />
            <Text style={[styles.completedText, { color: colors.successDark }]}>
              Done {habit.progress.currentStreak} day streak
            </Text>
          </View>
        )}
      </AnimatedPressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  cardCompleted: {
    // Applied inline with theme
  },
  cardPressed: {
    transform: [{ scale: 0.98 }],
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  headerLeft: {
    flex: 1,
    marginRight: 16,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },
  habitName: {
    fontSize: 17,
    fontWeight: "700",
    flex: 1,
    letterSpacing: -0.3,
  },
  habitNameCompleted: {
    // Applied inline with theme
  },
  notesIcon: {
    fontSize: 14,
    marginLeft: 6,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  typeIcon: {
    fontSize: 13,
    marginRight: 4,
  },
  progressText: {
    fontSize: 13,
    fontWeight: "600",
  },
  percentageText: {
    fontSize: 13,
    marginLeft: 4,
  },
  notesPreview: {
    marginTop: 16,
    marginBottom: 12,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  notesHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 6,
  },
  notesLabel: {
    fontSize: 12,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  notesText: {
    fontSize: 14,
    lineHeight: 20,
  },
  feedbackBar: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  feedbackBarText: {
    fontSize: 13,
    fontWeight: "500",
  },
  actions: {
    flexDirection: "row",
    gap: 10,
  },
  actionButton: {
    flex: 1,
  },
  completedBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  completedText: {
    fontSize: 13,
    textAlign: "center",
    fontWeight: "600",
  },
});
