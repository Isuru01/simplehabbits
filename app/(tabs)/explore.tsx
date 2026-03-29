/**
 * Settings / About Screen
 * App settings and information
 */

import type { Theme } from "@/constants/colors";
import { useThemeColors } from "@/hooks/use-theme-colors";
import {
  areNotificationsEnabled,
  requestNotificationPermissions,
} from "@/lib/notifications";
import { useHabitStore } from "@/lib/stores/habit-store";
import { userStorage } from "@/lib/user-storage";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
export default function SettingsScreen() {
  const { colors, isDark, theme, setTheme } = useThemeColors();
  const { userProfile, loadUserProfile, resetData } = useHabitStore();
  const router = useRouter();
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);

  useEffect(() => {
    checkNotificationStatus();
  }, []);

  const checkNotificationStatus = async () => {
    const enabled = await areNotificationsEnabled();
    setNotificationsEnabled(enabled);
  };

  const handleNotificationToggle = async (value: boolean) => {
    if (value) {
      // Request permissions when enabling
      const granted = await requestNotificationPermissions();
      if (granted) {
        setNotificationsEnabled(true);
        if (Platform.OS !== "web") {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }
      } else {
        Alert.alert(
          "Notifications Disabled",
          "Please enable notifications in your device settings to use this feature.",
          [
            { text: "Cancel", style: "cancel" },
            {
              text: "Open Settings",
              onPress: () => {
                // On iOS/Android, this would open app settings
                // For now, just show info
                Alert.alert(
                  "Enable Notifications",
                  "Go to Settings > Notifications > Simple Habits and enable notifications.",
                );
              },
            },
          ],
        );
      }
    } else {
      // Inform user they need to disable in device settings
      Alert.alert(
        "Disable Notifications",
        "Notifications are currently enabled. You can disable them by:\n\n1. Turning off reminders for individual habits\n2. Or disable notifications for this app in your device settings",
        [{ text: "OK" }],
      );
    }
  };

  const handleThemeChange = async (newTheme: Theme) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    await setTheme(newTheme);
  };

  const handleResetOnboarding = async () => {
    Alert.alert(
      "Reset Onboarding",
      "This will clear your profile and show the onboarding again. Your habits will be preserved.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reset",
          style: "destructive",
          onPress: async () => {
            await userStorage.clearProfile();
            router.replace("/onboarding");
          },
        },
      ],
    );
  };

  const handleResetAllData = () => {
    Alert.alert(
      "⚠️ Reset All Data",
      "This will permanently delete:\n\n• All your habits\n• All check-in history\n• All progress and statistics\n• Your profile and goals\n\nThis action cannot be undone!\n\nAre you sure you want to start fresh?",
      [
        {
          text: "Cancel",
          style: "cancel",
          onPress: () => {
            if (Platform.OS !== "web") {
              Haptics.notificationAsync(
                Haptics.NotificationFeedbackType.Success,
              );
            }
          },
        },
        {
          text: "Delete Everything",
          style: "destructive",
          onPress: () => {
            // Second confirmation
            Alert.alert(
              "Final Confirmation",
              "This is your last chance!\n\nAll your data will be permanently deleted and you'll start with a clean slate.\n\nProceed with deletion?",
              [
                {
                  text: "No, Go Back",
                  style: "cancel",
                  onPress: () => {
                    if (Platform.OS !== "web") {
                      Haptics.notificationAsync(
                        Haptics.NotificationFeedbackType.Success,
                      );
                    }
                  },
                },
                {
                  text: "Yes, Delete All",
                  style: "destructive",
                  onPress: async () => {
                    try {
                      if (Platform.OS !== "web") {
                        Haptics.notificationAsync(
                          Haptics.NotificationFeedbackType.Warning,
                        );
                      }
                      // Reset all data
                      await resetData();
                      await userStorage.clearProfile();
                      // Navigate to onboarding
                      router.replace("/onboarding");
                    } catch (error) {
                      Alert.alert(
                        "Error",
                        "Failed to reset data. Please try again.",
                        [{ text: "OK" }],
                      );
                    }
                  },
                },
              ],
            );
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
      edges={["top"]}
    >
      <StatusBar style={isDark ? "light" : "dark"} />

      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.card }]}>
        <Text style={[styles.title, { color: colors.text }]}>Settings</Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Theme Section */}
        <View style={[styles.section, { backgroundColor: colors.card }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Appearance
          </Text>
          <Text
            style={[styles.sectionDescription, { color: colors.textSecondary }]}
          >
            Choose your preferred theme
          </Text>

          <View style={styles.themeOptions}>
            <Pressable
              onPress={() => handleThemeChange("light")}
              style={({ pressed }) => [
                styles.themeOption,
                {
                  backgroundColor: colors.cardSecondary,
                  borderColor:
                    theme === "light" ? colors.primary : colors.border,
                },
                theme === "light" && { borderWidth: 2 },
                pressed && { opacity: 0.7 },
              ]}
            >
              <Ionicons name="sunny" size={28} color={colors.text} />
              <Text style={[styles.themeLabel, { color: colors.text }]}>
                Light
              </Text>
              {theme === "light" && (
                <Ionicons
                  name="checkmark-circle"
                  size={24}
                  color={colors.primary}
                />
              )}
            </Pressable>

            <Pressable
              onPress={() => handleThemeChange("dark")}
              style={({ pressed }) => [
                styles.themeOption,
                {
                  backgroundColor: colors.cardSecondary,
                  borderColor:
                    theme === "dark" ? colors.primary : colors.border,
                },
                theme === "dark" && { borderWidth: 2 },
                pressed && { opacity: 0.7 },
              ]}
            >
              <Ionicons name="moon" size={28} color={colors.text} />
              <Text style={[styles.themeLabel, { color: colors.text }]}>
                Dark
              </Text>
              {theme === "dark" && (
                <Ionicons
                  name="checkmark-circle"
                  size={24}
                  color={colors.primary}
                />
              )}
            </Pressable>

            <Pressable
              onPress={() => handleThemeChange("system")}
              style={({ pressed }) => [
                styles.themeOption,
                {
                  backgroundColor: colors.cardSecondary,
                  borderColor:
                    theme === "system" ? colors.primary : colors.border,
                },
                theme === "system" && { borderWidth: 2 },
                pressed && { opacity: 0.7 },
              ]}
            >
              <Ionicons name="phone-portrait" size={28} color={colors.text} />
              <Text style={[styles.themeLabel, { color: colors.text }]}>
                System
              </Text>
              {theme === "system" && (
                <Ionicons
                  name="checkmark-circle"
                  size={24}
                  color={colors.primary}
                />
              )}
            </Pressable>
          </View>
        </View>

        {/* About Section */}
        <View style={[styles.section, { backgroundColor: colors.card }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            About Simple Habits
          </Text>
          <Text style={[styles.aboutText, { color: colors.textSecondary }]}>
            Build better habits with science-based tracking. Never miss twice,
            and watch your progress grow day by day.
          </Text>
          <Text style={[styles.aboutText, { color: colors.textSecondary }]}>
            Version 1.2{"\n"}© 2026 Simple Habits
          </Text>

          {/* User Profile Info */}
          {userProfile && (
            <View
              style={[
                styles.profileInfo,
                { backgroundColor: colors.cardSecondary },
              ]}
            >
              <Ionicons name="person-circle" size={24} color={colors.primary} />
              <View style={styles.profileInfoText}>
                <Text style={[styles.profileName, { color: colors.text }]}>
                  {userProfile.name}
                </Text>
                {userProfile.goals.length > 0 && (
                  <Text
                    style={[
                      styles.profileGoals,
                      { color: colors.textSecondary },
                    ]}
                  >
                    {userProfile.goals.length} goal
                    {userProfile.goals.length !== 1 ? "s" : ""} set
                  </Text>
                )}
              </View>
            </View>
          )}

          {/* Reset Onboarding Button (for testing) */}
          <Pressable
            onPress={handleResetOnboarding}
            style={({ pressed }) => [
              styles.resetButton,
              {
                backgroundColor: colors.cardSecondary,
                borderColor: colors.border,
              },
              pressed && { opacity: 0.7 },
            ]}
          >
            <Ionicons name="refresh" size={18} color={colors.textSecondary} />
            <Text
              style={[styles.resetButtonText, { color: colors.textSecondary }]}
            >
              Reset Onboarding
            </Text>
          </Pressable>
        </View>

        {/* Notifications Section */}
        {Platform.OS !== "web" && (
          <View style={[styles.section, { backgroundColor: colors.card }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Notifications
            </Text>
            <Text
              style={[
                styles.sectionDescription,
                { color: colors.textSecondary },
              ]}
            >
              Manage reminder notifications for your habits
            </Text>

            <View style={styles.notificationRow}>
              <View style={styles.notificationInfo}>
                <Ionicons
                  name="notifications"
                  size={24}
                  color={
                    notificationsEnabled ? colors.primary : colors.textSecondary
                  }
                />
                <View style={styles.notificationTextContainer}>
                  <Text
                    style={[styles.notificationTitle, { color: colors.text }]}
                  >
                    Push Notifications
                  </Text>
                  <Text
                    style={[
                      styles.notificationDesc,
                      { color: colors.textSecondary },
                    ]}
                  >
                    {notificationsEnabled
                      ? "Enabled - You'll receive reminders"
                      : "Disabled - No reminders will be sent"}
                  </Text>
                </View>
              </View>
              <Switch
                value={notificationsEnabled}
                onValueChange={handleNotificationToggle}
                trackColor={{
                  false: colors.border,
                  true: colors.primary,
                }}
                thumbColor="#ffffff"
              />
            </View>

            {notificationsEnabled && (
              <View
                style={[
                  styles.notificationHint,
                  { backgroundColor: colors.cardSecondary },
                ]}
              >
                <Ionicons
                  name="information-circle"
                  size={20}
                  color={colors.primary}
                />
                <Text
                  style={[
                    styles.notificationHintText,
                    { color: colors.textSecondary },
                  ]}
                >
                  Set individual reminder times when creating or editing habits
                </Text>
              </View>
            )}
          </View>
        )}

        {/* Data Management Section */}
        <View style={[styles.section, { backgroundColor: colors.card }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Data Management
          </Text>
          <Text
            style={[styles.sectionDescription, { color: colors.textSecondary }]}
          >
            Manage your app data and start fresh if needed
          </Text>

          {/* Warning Box */}
          <View
            style={[
              styles.warningBox,
              {
                backgroundColor: colors.error + "15",
                borderColor: colors.error + "40",
              },
            ]}
          >
            <Ionicons name="warning" size={20} color={colors.error} />
            <Text style={[styles.warningText, { color: colors.error }]}>
              Resetting will permanently delete all your data
            </Text>
          </View>

          {/* Reset All Data Button */}
          <Pressable
            onPress={handleResetAllData}
            style={({ pressed }) => [
              styles.dangerButton,
              {
                backgroundColor: colors.error + "20",
                borderColor: colors.error,
              },
              pressed && { opacity: 0.7 },
            ]}
          >
            <Ionicons name="trash-bin" size={18} color={colors.error} />
            <Text style={[styles.dangerButtonText, { color: colors.error }]}>
              Reset All Data & Start Fresh
            </Text>
          </Pressable>

          <Text style={[styles.helpText, { color: colors.textSecondary }]}>
            This will delete all habits, progress, and profile data. You'll go
            through onboarding again with a clean slate.
          </Text>
        </View>

        {/* Philosophy Section */}
        <View style={[styles.section, { backgroundColor: colors.card }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Our Philosophy
          </Text>
          <View style={styles.philosophyItem}>
            <Text style={styles.philosophyIcon}>💪</Text>
            <View style={styles.philosophyContent}>
              <Text style={[styles.philosophyTitle, { color: colors.text }]}>
                Never Miss Twice
              </Text>
              <Text
                style={[styles.philosophyText, { color: colors.textSecondary }]}
              >
                Missing once is okay. Missing twice starts a pattern. We gently
                remind you to get back on track.
              </Text>
            </View>
          </View>

          <View style={styles.philosophyItem}>
            <Text style={styles.philosophyIcon}>🎯</Text>
            <View style={styles.philosophyContent}>
              <Text style={[styles.philosophyTitle, { color: colors.text }]}>
                Science-Based Duration
              </Text>
              <Text
                style={[styles.philosophyText, { color: colors.textSecondary }]}
              >
                Habits take 21-120 days to form, depending on complexity. We use
                research-backed timeframes.
              </Text>
            </View>
          </View>

          <View style={styles.philosophyItem}>
            <Text style={styles.philosophyIcon}>📊</Text>
            <View style={styles.philosophyContent}>
              <Text style={[styles.philosophyTitle, { color: colors.text }]}>
                Progress, Not Perfection
              </Text>
              <Text
                style={[styles.philosophyText, { color: colors.textSecondary }]}
              >
                Focus on the trend, not individual days. Consistency beats
                intensity.
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: 16,
    paddingBottom: 16,
    paddingHorizontal: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  title: {
    fontSize: 30,
    fontWeight: "bold",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    gap: 16,
  },
  section: {
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "600",
    marginBottom: 8,
  },
  sectionDescription: {
    fontSize: 14,
    marginBottom: 16,
  },
  themeOptions: {
    flexDirection: "row",
    gap: 12,
  },
  themeOption: {
    flex: 1,
    alignItems: "center",
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  themeIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  themeLabel: {
    fontSize: 14,
    fontWeight: "600",
  },
  checkmark: {
    position: "absolute",
    top: 8,
    right: 8,
    fontSize: 16,
    color: "#10b981",
  },
  aboutText: {
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 12,
  },
  philosophyItem: {
    flexDirection: "row",
    marginBottom: 20,
  },
  philosophyIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  philosophyContent: {
    flex: 1,
  },
  philosophyTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
  },
  philosophyText: {
    fontSize: 14,
    lineHeight: 20,
  },
  profileInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: 8,
    marginTop: 12,
  },
  profileInfoText: {
    flex: 1,
  },
  profileName: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 2,
  },
  profileGoals: {
    fontSize: 13,
  },
  resetButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginTop: 12,
    borderWidth: 1,
  },
  resetButtonText: {
    fontSize: 14,
    fontWeight: "600",
  },
  warningBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 12,
  },
  warningText: {
    flex: 1,
    fontSize: 13,
    fontWeight: "600",
  },
  dangerButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 2,
  },
  dangerButtonText: {
    fontSize: 15,
    fontWeight: "700",
  },
  helpText: {
    fontSize: 12,
    lineHeight: 18,
    marginTop: 8,
    textAlign: "center",
  },
  notificationRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 8,
  },
  notificationInfo: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  notificationTextContainer: {
    flex: 1,
  },
  notificationTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 2,
  },
  notificationDesc: {
    fontSize: 13,
  },
  notificationHint: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    borderRadius: 8,
    marginTop: 12,
  },
  notificationHintText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
  },
});
