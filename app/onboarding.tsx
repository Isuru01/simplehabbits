import { useThemeColors } from "@/hooks/use-theme-colors";
import { requestNotificationPermissions } from "@/lib/notifications";
import { userStorage } from "@/lib/user-storage";
import { GOAL_OPTIONS } from "@/types/user";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  Pressable,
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
  SlideInRight,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

export default function OnboardingScreen() {
  const { colors } = useThemeColors();
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [selectedGoals, setSelectedGoals] = useState<string[]>([]);
  const [permissionGranted, setPermissionGranted] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);

  const handleNext = () => {
    if (step < 3) {
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    if (step > 0) {
      setStep(step - 1);
    }
  };

  const toggleGoal = (goalId: string) => {
    setSelectedGoals((prev) =>
      prev.includes(goalId)
        ? prev.filter((id) => id !== goalId)
        : [...prev, goalId],
    );
  };

  const handleRequestPermissions = async () => {
    const granted = await requestNotificationPermissions();
    setPermissionGranted(granted);
    await handleComplete();
  };

  const handleSkipPermissions = async () => {
    setPermissionGranted(false);
    await handleComplete();
  };

  const handleComplete = async () => {
    if (isCompleting) return;
    setIsCompleting(true);
    try {
      console.log(
        "Completing onboarding with name:",
        name,
        "goals:",
        selectedGoals,
      );
      const profile = await userStorage.completeOnboarding(name, selectedGoals);
      console.log("Onboarding completed, profile saved:", profile);

      // Small delay to ensure AsyncStorage write completes
      await new Promise((resolve) => setTimeout(resolve, 100));

      router.replace("/(tabs)");
    } catch (error) {
      console.error("Error completing onboarding:", error);
      setIsCompleting(false);
    }
  };

  const canProceed = () => {
    if (step === 0) return true;
    if (step === 1) return name.trim().length >= 2;
    if (step === 2) return selectedGoals.length > 0;
    if (step === 3) return true;
    return false;
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
      edges={["top", "bottom"]}
    >
      {/* Progress Indicator */}
      <Animated.View entering={FadeIn} style={styles.progressContainer}>
        <View style={styles.progressBar}>
          {[0, 1, 2, 3].map((index) => (
            <View
              key={index}
              style={[
                styles.progressDot,
                {
                  backgroundColor:
                    step >= index ? colors.primary : colors.border,
                  width: step === index ? 32 : 8,
                },
              ]}
            />
          ))}
        </View>
        {step > 0 && (
          <Pressable onPress={handleBack} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </Pressable>
        )}
      </Animated.View>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.content}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Welcome Screen */}
          {step === 0 && (
            <Animated.View
              entering={FadeInUp.delay(200)}
              style={styles.stepContainer}
            >
              <Text style={styles.welcomeEmoji}>🌱</Text>
              <Text style={[styles.title, { color: colors.text }]}>
                Welcome to Simple Habits
              </Text>
              <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                Build better habits, one day at a time
              </Text>

              <View style={styles.featureList}>
                {[
                  { icon: "checkmark-circle", text: "Track your daily habits" },
                  { icon: "trending-up", text: "Monitor your progress" },
                  { icon: "flame", text: "Build lasting streaks" },
                  { icon: "sparkles", text: "Celebrate your wins" },
                ].map((feature, index) => (
                  <Animated.View
                    key={feature.text}
                    entering={FadeInDown.delay(400 + index * 100)}
                    style={styles.featureItem}
                  >
                    <View
                      style={[
                        styles.featureIcon,
                        { backgroundColor: colors.primary + "20" },
                      ]}
                    >
                      <Ionicons
                        name={feature.icon as any}
                        size={24}
                        color={colors.primary}
                      />
                    </View>
                    <Text style={[styles.featureText, { color: colors.text }]}>
                      {feature.text}
                    </Text>
                  </Animated.View>
                ))}
              </View>
            </Animated.View>
          )}

          {/* Name Input Screen */}
          {step === 1 && (
            <Animated.View entering={SlideInRight} style={styles.stepContainer}>
              <Text style={styles.stepEmoji}>👋</Text>
              <Text style={[styles.title, { color: colors.text }]}>
                What's your name?
              </Text>
              <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                Let's personalize your experience
              </Text>

              <View style={styles.inputContainer}>
                <TextInput
                  value={name}
                  onChangeText={setName}
                  placeholder="Enter your name"
                  placeholderTextColor={colors.textSecondary}
                  style={[
                    styles.input,
                    {
                      backgroundColor: colors.card,
                      color: colors.text,
                      borderColor: colors.border,
                    },
                  ]}
                  autoFocus
                  autoCapitalize="words"
                  returnKeyType="next"
                  onSubmitEditing={() => canProceed() && handleNext()}
                />
                {name.length > 0 && (
                  <Animated.View entering={FadeIn}>
                    <Text
                      style={[
                        styles.previewText,
                        { color: colors.textSecondary },
                      ]}
                    >
                      Hi, {name}! 👋
                    </Text>
                  </Animated.View>
                )}
              </View>
            </Animated.View>
          )}

          {/* Goals Selection Screen */}
          {step === 2 && (
            <Animated.View entering={SlideInRight} style={styles.stepContainer}>
              <Text style={styles.stepEmoji}>🎯</Text>
              <Text style={[styles.title, { color: colors.text }]}>
                What do you want to achieve?
              </Text>
              <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                Select all that apply
              </Text>

              <View style={styles.goalsGrid}>
                {GOAL_OPTIONS.map((goal, index) => {
                  const isSelected = selectedGoals.includes(goal.id);
                  return (
                    <Animated.View
                      key={goal.id}
                      entering={FadeInDown.delay(200 + index * 50)}
                    >
                      <Pressable
                        onPress={() => toggleGoal(goal.id)}
                        style={({ pressed }) => [
                          styles.goalCard,
                          {
                            backgroundColor: isSelected
                              ? colors.primary
                              : colors.card,
                            borderColor: isSelected
                              ? colors.primary
                              : colors.border,
                          },
                          pressed && styles.goalCardPressed,
                        ]}
                      >
                        <Text style={styles.goalEmoji}>{goal.emoji}</Text>
                        <Text
                          style={[
                            styles.goalLabel,
                            { color: isSelected ? "#ffffff" : colors.text },
                          ]}
                        >
                          {goal.label}
                        </Text>
                        {isSelected && (
                          <View style={styles.checkmark}>
                            <Ionicons
                              name="checkmark-circle"
                              size={20}
                              color="#ffffff"
                            />
                          </View>
                        )}
                      </Pressable>
                    </Animated.View>
                  );
                })}
              </View>
            </Animated.View>
          )}

          {/* Permissions Screen */}
          {step === 3 && (
            <Animated.View entering={SlideInRight} style={styles.stepContainer}>
              <Text style={styles.stepEmoji}>🔔</Text>
              <Text style={[styles.title, { color: colors.text }]}>
                Stay on track with reminders
              </Text>
              <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                Get gentle notifications to help you maintain your habits
              </Text>

              <View style={styles.permissionFeatures}>
                {[
                  { icon: "notifications", text: "Daily habit reminders" },
                  { icon: "time", text: "Customizable timing" },
                  { icon: "heart", text: "Gentle, non-intrusive" },
                  { icon: "power", text: "Easy to disable anytime" },
                ].map((feature, index) => (
                  <Animated.View
                    key={feature.text}
                    entering={FadeInDown.delay(200 + index * 100)}
                    style={styles.permissionFeature}
                  >
                    <View
                      style={[
                        styles.permissionIcon,
                        { backgroundColor: colors.primary + "20" },
                      ]}
                    >
                      <Ionicons
                        name={feature.icon as any}
                        size={20}
                        color={colors.primary}
                      />
                    </View>
                    <Text
                      style={[styles.permissionText, { color: colors.text }]}
                    >
                      {feature.text}
                    </Text>
                  </Animated.View>
                ))}
              </View>

              <View style={styles.permissionButtons}>
                <Pressable
                  onPress={handleRequestPermissions}
                  style={({ pressed }) => [
                    styles.permissionButton,
                    styles.permissionButtonPrimary,
                    {
                      backgroundColor: colors.primary,
                      opacity: pressed ? 0.8 : 1,
                    },
                  ]}
                >
                  <Ionicons name="checkmark-circle" size={20} color="#ffffff" />
                  <Text style={styles.permissionButtonText}>
                    Enable Notifications
                  </Text>
                </Pressable>

                <Pressable
                  onPress={handleSkipPermissions}
                  style={({ pressed }) => [
                    styles.permissionButton,
                    styles.permissionButtonSecondary,
                    {
                      borderColor: colors.border,
                      backgroundColor: colors.card,
                      opacity: pressed ? 0.6 : 1,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.permissionButtonTextSecondary,
                      { color: colors.text },
                    ]}
                  >
                    Maybe Later
                  </Text>
                </Pressable>
              </View>
            </Animated.View>
          )}
        </ScrollView>

        {/* Action Button */}
        {step !== 3 && (
          <Animated.View entering={FadeInUp.delay(300)} style={styles.footer}>
            <Pressable
              onPress={step === 2 ? handleNext : handleNext}
              disabled={!canProceed() || isCompleting}
              style={({ pressed }) => [
                styles.button,
                {
                  backgroundColor: canProceed()
                    ? colors.primary
                    : colors.border,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              {isCompleting ? (
                <Text style={styles.buttonText}>Setting up...</Text>
              ) : (
                <>
                  <Text style={styles.buttonText}>
                    {step === 2 ? "Continue" : "Continue"}
                  </Text>
                  <Ionicons name="arrow-forward" size={20} color="#ffffff" />
                </>
              )}
            </Pressable>
            {step === 2 && (
              <Text style={[styles.skipText, { color: colors.textSecondary }]}>
                {selectedGoals.length} goal
                {selectedGoals.length !== 1 ? "s" : ""} selected
              </Text>
            )}
          </Animated.View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  progressContainer: {
    paddingTop: 20,
    paddingHorizontal: 24,
    paddingBottom: 20,
  },
  progressBar: {
    flexDirection: "row",
    gap: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  progressDot: {
    height: 8,
    borderRadius: 4,
  },
  backButton: {
    position: "absolute",
    left: 24,
    top: 20,
    padding: 8,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
  },
  stepContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 40,
  },
  welcomeEmoji: {
    fontSize: 80,
    marginBottom: 24,
  },
  stepEmoji: {
    fontSize: 64,
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    textAlign: "center",
    marginBottom: 40,
    paddingHorizontal: 20,
  },
  featureList: {
    width: "100%",
    gap: 16,
  },
  featureItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  featureIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  featureText: {
    fontSize: 16,
    fontWeight: "600",
  },
  inputContainer: {
    width: "100%",
    gap: 16,
  },
  input: {
    width: "100%",
    padding: 16,
    borderRadius: 12,
    fontSize: 18,
    fontWeight: "600",
    borderWidth: 2,
  },
  previewText: {
    fontSize: 20,
    textAlign: "center",
    fontWeight: "600",
  },
  goalsGrid: {
    width: "100%",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    justifyContent: "center",
  },
  goalCard: {
    width: (width - 72) / 2,
    padding: 16,
    borderRadius: 16,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 120,
    position: "relative",
  },
  goalCardPressed: {
    opacity: 0.7,
  },
  goalEmoji: {
    fontSize: 32,
    marginBottom: 8,
  },
  goalLabel: {
    fontSize: 14,
    fontWeight: "600",
    textAlign: "center",
  },
  checkmark: {
    position: "absolute",
    top: 8,
    right: 8,
  },
  footer: {
    padding: 24,
    gap: 12,
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 16,
    borderRadius: 12,
  },
  buttonText: {
    color: "#ffffff",
    fontSize: 18,
    fontWeight: "bold",
  },
  skipText: {
    fontSize: 14,
    textAlign: "center",
  },
  permissionFeatures: {
    width: "100%",
    gap: 12,
    marginBottom: 32,
  },
  permissionFeature: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 4,
  },
  permissionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  permissionText: {
    fontSize: 15,
    fontWeight: "500",
    flex: 1,
  },
  permissionButtons: {
    width: "100%",
    gap: 12,
  },
  permissionButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 16,
    borderRadius: 12,
  },
  permissionButtonPrimary: {
    // backgroundColor set dynamically
  },
  permissionButtonSecondary: {
    borderWidth: 2,
  },
  permissionButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "bold",
  },
  permissionButtonTextSecondary: {
    fontSize: 16,
    fontWeight: "600",
  },
});
