/**
 * EmptyState - Friendly empty state component
 * Guides users when no data is available
 */

import React from "react";
import { StyleSheet } from "react-native";
import Animated, { FadeIn, FadeInUp } from "react-native-reanimated";

interface EmptyStateProps {
  icon?: string;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export function EmptyState({
  icon = "🌱",
  title,
  description,
  action,
}: EmptyStateProps) {
  return (
    <Animated.View entering={FadeIn.duration(500)} style={styles.container}>
      <Animated.Text
        entering={FadeInUp.duration(500).delay(100)}
        style={styles.icon}
      >
        {icon}
      </Animated.Text>
      <Animated.Text
        entering={FadeInUp.duration(500).delay(200)}
        style={styles.title}
      >
        {title}
      </Animated.Text>
      <Animated.Text
        entering={FadeInUp.duration(500).delay(300)}
        style={styles.description}
      >
        {description}
      </Animated.Text>
      {action && (
        <Animated.View
          entering={FadeInUp.duration(500).delay(400)}
          style={styles.action}
        >
          {action}
        </Animated.View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
    paddingVertical: 48,
  },
  icon: {
    fontSize: 60,
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#111827",
    marginBottom: 8,
    textAlign: "center",
  },
  description: {
    fontSize: 16,
    color: "#6b7280",
    textAlign: "center",
    marginBottom: 24,
    maxWidth: 400,
  },
  action: {
    width: "100%",
    alignItems: "center",
  },
});
