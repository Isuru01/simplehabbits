/**
 * Enhanced Stats Components
 * Display advanced statistics: streaks, strength score, yearly overview
 */

import { useThemeColors } from "@/hooks/use-theme-colors";
import type {
    HabitStrength,
    StreakInfo,
    YearlyOverview
} from "@/lib/statistics";
import { Ionicons } from "@expo/vector-icons";
import { format } from "date-fns";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";

interface StreakDisplayProps {
  streaks: StreakInfo;
}

export function StreakDisplay({ streaks }: StreakDisplayProps) {
  const { colors } = useThemeColors();

  return (
    <Animated.View
      entering={FadeIn.duration(400)}
      style={[
        styles.card,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      <View style={styles.cardHeader}>
        <Ionicons name="flame" size={24} color={colors.warning} />
        <Text style={[styles.cardTitle, { color: colors.text }]}>Streaks</Text>
      </View>

      <View style={styles.streakContainer}>
        <View style={styles.streakItem}>
          <Text style={[styles.streakValue, { color: colors.primary }]}>
            {streaks.current}
          </Text>
          <Text style={[styles.streakLabel, { color: colors.textSecondary }]}>
            Current Streak
          </Text>
        </View>

        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        <View style={styles.streakItem}>
          <Text style={[styles.streakValue, { color: colors.success }]}>
            {streaks.longest}
          </Text>
          <Text style={[styles.streakLabel, { color: colors.textSecondary }]}>
            Best Streak
          </Text>
        </View>
      </View>

      {streaks.longest > 0 && (
        <View
          style={[
            styles.streakDetails,
            { backgroundColor: colors.cardSecondary },
          ]}
        >
          <Ionicons name="trophy" size={16} color={colors.warning} />
          <Text
            style={[styles.streakDetailsText, { color: colors.textSecondary }]}
          >
            Best: {format(new Date(streaks.longestStart), "MMM d")} -{" "}
            {format(new Date(streaks.longestEnd), "MMM d, yyyy")}
          </Text>
        </View>
      )}
    </Animated.View>
  );
}

interface HabitStrengthDisplayProps {
  strength: HabitStrength;
}

export function HabitStrengthDisplay({ strength }: HabitStrengthDisplayProps) {
  const { colors } = useThemeColors();

  const getLevelColor = () => {
    switch (strength.level) {
      case "Excellent":
        return colors.success;
      case "Strong":
        return colors.primary;
      case "Developing":
        return colors.warning;
      default:
        return colors.textSecondary;
    }
  };

  const getLevelIcon = () => {
    switch (strength.level) {
      case "Excellent":
        return "shield-checkmark";
      case "Strong":
        return "shield";
      case "Developing":
        return "shield-half";
      default:
        return "shield-outline";
    }
  };

  return (
    <Animated.View
      entering={FadeIn.duration(400).delay(100)}
      style={[
        styles.card,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      <View style={styles.cardHeader}>
        <Ionicons name={getLevelIcon()} size={24} color={getLevelColor()} />
        <Text style={[styles.cardTitle, { color: colors.text }]}>
          Habit Strength
        </Text>
      </View>

      <View style={styles.strengthMain}>
        <View style={styles.strengthScore}>
          <Text style={[styles.strengthValue, { color: getLevelColor() }]}>
            {strength.score}
          </Text>
          <Text style={[styles.strengthLevel, { color: getLevelColor() }]}>
            {strength.level}
          </Text>
        </View>

        <View style={styles.strengthBars}>
          <View style={styles.strengthBar}>
            <Text
              style={[styles.strengthBarLabel, { color: colors.textSecondary }]}
            >
              Consistency
            </Text>
            <View
              style={[
                styles.strengthBarTrack,
                { backgroundColor: colors.border },
              ]}
            >
              <View
                style={[
                  styles.strengthBarFill,
                  {
                    backgroundColor: colors.primary,
                    width: `${strength.consistency}%`,
                  },
                ]}
              />
            </View>
            <Text style={[styles.strengthBarValue, { color: colors.text }]}>
              {strength.consistency}%
            </Text>
          </View>

          <View style={styles.strengthBar}>
            <Text
              style={[styles.strengthBarLabel, { color: colors.textSecondary }]}
            >
              Longevity
            </Text>
            <View
              style={[
                styles.strengthBarTrack,
                { backgroundColor: colors.border },
              ]}
            >
              <View
                style={[
                  styles.strengthBarFill,
                  {
                    backgroundColor: colors.success,
                    width: `${Math.min(100, (strength.longevity / 90) * 100)}%`,
                  },
                ]}
              />
            </View>
            <Text style={[styles.strengthBarValue, { color: colors.text }]}>
              {strength.longevity} days
            </Text>
          </View>
        </View>
      </View>
    </Animated.View>
  );
}

interface YearlyOverviewDisplayProps {
  overview: YearlyOverview;
}

export function YearlyOverviewDisplay({
  overview,
}: YearlyOverviewDisplayProps) {
  const { colors } = useThemeColors();

  const maxCompleted = Math.max(
    ...overview.monthlyStats.map((s) => s.completed),
    1,
  );

  return (
    <Animated.View
      entering={FadeIn.duration(400).delay(200)}
      style={[
        styles.card,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      <View style={styles.cardHeader}>
        <Ionicons name="calendar" size={24} color={colors.primary} />
        <Text style={[styles.cardTitle, { color: colors.text }]}>
          Yearly Overview {overview.year}
        </Text>
      </View>

      {/* Year Summary */}
      <View
        style={[styles.yearSummary, { backgroundColor: colors.cardSecondary }]}
      >
        <View style={styles.yearStat}>
          <Text style={[styles.yearStatValue, { color: colors.text }]}>
            {overview.totalCompleted}
          </Text>
          <Text style={[styles.yearStatLabel, { color: colors.textSecondary }]}>
            Days Completed
          </Text>
        </View>
        <View style={styles.yearStat}>
          <Text style={[styles.yearStatValue, { color: colors.success }]}>
            {overview.completionRate}%
          </Text>
          <Text style={[styles.yearStatLabel, { color: colors.textSecondary }]}>
            Success Rate
          </Text>
        </View>
      </View>

      {/* Monthly Chart */}
      <View style={styles.monthlyChart}>
        {overview.monthlyStats.map((stat, index) => {
          const height =
            stat.total > 0 ? (stat.completed / maxCompleted) * 80 : 0;
          const isCurrentMonth = stat.month.includes(
            format(new Date(), "MMM yyyy"),
          );

          return (
            <View key={index} style={styles.monthColumn}>
              <View style={styles.monthBar}>
                <View
                  style={[
                    styles.monthBarFill,
                    {
                      height: height,
                      backgroundColor: isCurrentMonth
                        ? colors.primary
                        : colors.success,
                      opacity: stat.percentage / 100,
                    },
                  ]}
                />
              </View>
              <Text style={[styles.monthLabel, { color: colors.textTertiary }]}>
                {stat.month.split(" ")[0].substring(0, 1)}
              </Text>
            </View>
          );
        })}
      </View>

      {/* Best/Worst Months */}
      {overview.bestMonth && (
        <View style={styles.monthHighlights}>
          <View
            style={[
              styles.monthHighlight,
              { backgroundColor: colors.successLight },
            ]}
          >
            <Ionicons name="trending-up" size={16} color={colors.success} />
            <Text
              style={[styles.monthHighlightText, { color: colors.success }]}
            >
              Best: {overview.bestMonth.month} ({overview.bestMonth.percentage}
              %)
            </Text>
          </View>
          {overview.worstMonth &&
            overview.worstMonth.month !== overview.bestMonth.month && (
              <View
                style={[
                  styles.monthHighlight,
                  { backgroundColor: colors.warningLight },
                ]}
              >
                <Ionicons
                  name="trending-down"
                  size={16}
                  color={colors.warning}
                />
                <Text
                  style={[styles.monthHighlightText, { color: colors.warning }]}
                >
                  Lowest: {overview.worstMonth.month} (
                  {overview.worstMonth.percentage}%)
                </Text>
              </View>
            )}
        </View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "700",
  },
  streakContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  streakItem: {
    flex: 1,
    alignItems: "center",
  },
  streakValue: {
    fontSize: 36,
    fontWeight: "700",
    marginBottom: 4,
  },
  streakLabel: {
    fontSize: 13,
    fontWeight: "500",
  },
  divider: {
    width: 1,
    height: 40,
    marginHorizontal: 20,
  },
  streakDetails: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 16,
    padding: 12,
    borderRadius: 8,
  },
  streakDetailsText: {
    fontSize: 13,
    fontWeight: "500",
  },
  strengthMain: {
    flexDirection: "row",
    gap: 20,
  },
  strengthScore: {
    alignItems: "center",
    justifyContent: "center",
    minWidth: 80,
  },
  strengthValue: {
    fontSize: 48,
    fontWeight: "700",
    lineHeight: 54,
  },
  strengthLevel: {
    fontSize: 14,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  strengthBars: {
    flex: 1,
    gap: 16,
    justifyContent: "center",
  },
  strengthBar: {
    gap: 6,
  },
  strengthBarLabel: {
    fontSize: 12,
    fontWeight: "600",
  },
  strengthBarTrack: {
    height: 8,
    borderRadius: 4,
    overflow: "hidden",
  },
  strengthBarFill: {
    height: "100%",
    borderRadius: 4,
  },
  strengthBarValue: {
    fontSize: 12,
    fontWeight: "600",
  },
  yearSummary: {
    flexDirection: "row",
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  yearStat: {
    flex: 1,
    alignItems: "center",
  },
  yearStatValue: {
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 4,
  },
  yearStatLabel: {
    fontSize: 12,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  monthlyChart: {
    flexDirection: "row",
    alignItems: "flex-end",
    height: 100,
    gap: 8,
    marginBottom: 16,
  },
  monthColumn: {
    flex: 1,
    alignItems: "center",
    gap: 8,
  },
  monthBar: {
    width: "100%",
    height: 80,
    justifyContent: "flex-end",
  },
  monthBarFill: {
    width: "100%",
    borderRadius: 4,
    minHeight: 4,
  },
  monthLabel: {
    fontSize: 10,
    fontWeight: "600",
  },
  monthHighlights: {
    gap: 8,
  },
  monthHighlight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 10,
    borderRadius: 8,
  },
  monthHighlightText: {
    fontSize: 13,
    fontWeight: "600",
  },
});
