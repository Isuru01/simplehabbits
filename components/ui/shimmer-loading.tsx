/**
 * ShimmerLoading Component
 * Skeleton loader with shimmer effect for better perceived performance
 */

import { useThemeColors } from "@/hooks/use-theme-colors";
import React, { useEffect } from "react";
import { StyleSheet, useColorScheme, View } from "react-native";
import Animated, {
    Easing,
    interpolate,
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withTiming,
} from "react-native-reanimated";

interface ShimmerLoadingProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: any;
}

export function ShimmerLoading({
  width = "100%",
  height = 20,
  borderRadius = 8,
  style,
}: ShimmerLoadingProps) {
  const { colors } = useThemeColors();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const shimmer = useSharedValue(0);

  useEffect(() => {
    shimmer.value = withRepeat(
      withTiming(1, { duration: 1500, easing: Easing.linear }),
      -1,
      false,
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => {
    const translateX = interpolate(shimmer.value, [0, 1], [-300, 300]);

    return {
      transform: [{ translateX }],
    };
  });

  return (
    <View
      style={[
        styles.container,
        {
          width,
          height,
          borderRadius,
          backgroundColor: colors.cardSecondary,
        },
        style,
      ]}
    >
      <Animated.View
        style={[
          styles.shimmer,
          {
            backgroundColor: isDark
              ? "rgba(255, 255, 255, 0.1)"
              : "rgba(255, 255, 255, 0.5)",
          },
          animatedStyle,
        ]}
      />
    </View>
  );
}

export function HabitCardSkeleton() {
  const { colors } = useThemeColors();

  return (
    <View
      style={[
        styles.cardSkeleton,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      <View style={styles.cardHeader}>
        <ShimmerLoading width={40} height={40} borderRadius={20} />
        <View style={styles.cardHeaderText}>
          <ShimmerLoading width="70%" height={18} />
          <ShimmerLoading width="50%" height={14} style={{ marginTop: 8 }} />
        </View>
      </View>
      <View style={styles.cardProgress}>
        <ShimmerLoading width="100%" height={8} borderRadius={4} />
      </View>
      <View style={styles.cardActions}>
        <ShimmerLoading width="45%" height={44} borderRadius={12} />
        <ShimmerLoading width="45%" height={44} borderRadius={12} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: "hidden",
  },
  shimmer: {
    width: 300,
    height: "100%",
    opacity: 0.5,
  },
  cardSkeleton: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  cardHeaderText: {
    flex: 1,
    marginLeft: 12,
  },
  cardProgress: {
    marginBottom: 16,
  },
  cardActions: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
});
