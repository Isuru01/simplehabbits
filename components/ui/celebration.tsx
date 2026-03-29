/**
 * Celebration Component
 * Shows animated celebration when all habits are completed
 */

import React, { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withDelay,
    withSequence,
    withSpring,
    withTiming
} from "react-native-reanimated";

interface CelebrationProps {
  show: boolean;
  color?: string;
}

const Particle = ({ delay, color }: { delay: number; color: string }) => {
  const translateY = useSharedValue(-50);
  const translateX = useSharedValue(0);
  const scale = useSharedValue(0);
  const opacity = useSharedValue(1);
  const rotate = useSharedValue(0);

  useEffect(() => {
    // Random horizontal movement
    const randomX = (Math.random() - 0.5) * 200;
    const randomRotate = Math.random() * 720 - 360;

    translateY.value = withDelay(delay, withTiming(300, { duration: 1500 }));
    translateX.value = withDelay(delay, withSpring(randomX, { damping: 10 }));
    scale.value = withDelay(
      delay,
      withSequence(
        withSpring(1, { damping: 8 }),
        withDelay(1000, withTiming(0, { duration: 500 })),
      ),
    );
    opacity.value = withDelay(
      delay,
      withSequence(
        withTiming(1, { duration: 100 }),
        withDelay(1000, withTiming(0, { duration: 500 })),
      ),
    );
    rotate.value = withDelay(
      delay,
      withTiming(randomRotate, { duration: 1500 }),
    );
  }, [delay]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: translateY.value },
      { translateX: translateX.value },
      { scale: scale.value },
      { rotate: `${rotate.value}deg` },
    ],
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[styles.particle, { backgroundColor: color }, animatedStyle]}
    />
  );
};

export function Celebration({ show, color = "#10b981" }: CelebrationProps) {
  if (!show) return null;

  const colors = [
    "#10b981", // green
    "#3b82f6", // blue
    "#f59e0b", // amber
    "#ef4444", // red
    "#8b5cf6", // purple
    "#ec4899", // pink
  ];

  return (
    <View style={styles.container} pointerEvents="none">
      {Array.from({ length: 20 }).map((_, i) => (
        <Particle key={i} delay={i * 50} color={colors[i % colors.length]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "flex-start",
    pointerEvents: "none",
    zIndex: 1000,
  },
  particle: {
    position: "absolute",
    width: 10,
    height: 10,
    borderRadius: 5,
    top: 100,
  },
});
