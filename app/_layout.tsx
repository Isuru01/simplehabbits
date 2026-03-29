import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import * as Notifications from "expo-notifications";
import { Stack, useRouter, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { Platform } from "react-native";
import "react-native-reanimated";
import "../global.css";

import { ErrorBoundary } from "@/components/error-boundary";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { userStorage } from "@/lib/user-storage";

export const unstable_settings = {
  anchor: "(tabs)",
};

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const router = useRouter();
  const segments = useSegments();
  const [isCheckingOnboarding, setIsCheckingOnboarding] = useState(true);
  const [hasCheckedInitial, setHasCheckedInitial] = useState(false);

  // Check onboarding status on mount and when segments change
  useEffect(() => {
    if (!hasCheckedInitial) {
      checkOnboardingStatus();
      setHasCheckedInitial(true);
    }
  }, [hasCheckedInitial]);

  // Monitor segments for navigation
  useEffect(() => {
    if (hasCheckedInitial) {
      handleNavigation();
    }
  }, [segments, hasCheckedInitial]);

  useEffect(() => {
    checkNotificationPermissions();
  }, []);

  const checkNotificationPermissions = async () => {
    if (Platform.OS === "web") return;

    try {
      const { status } = await Notifications.getPermissionsAsync();
      // Just check, don't request here - let user do it via settings
      if (status !== "granted") {
        console.log("Notification permissions not granted");
      }
    } catch (error) {
      console.error("Error checking notification permissions:", error);
    }
  };

  const handleNavigation = async () => {
    try {
      const profile = await userStorage.getProfile();
      const inOnboarding = segments[0] === "onboarding";

      // Prevent redirect loops
      if (!profile?.onboardingCompleted && !inOnboarding) {
        router.replace("/onboarding");
      } else if (profile?.onboardingCompleted && inOnboarding) {
        router.replace("/(tabs)");
      }
    } catch (error) {
      console.error("Error handling navigation:", error);
    }
  };

  const checkOnboardingStatus = async () => {
    try {
      const profile = await userStorage.getProfile();
      console.log("Onboarding check - Profile:", profile);

      const inOnboarding = segments[0] === "onboarding";

      if (!profile?.onboardingCompleted && !inOnboarding) {
        console.log("No profile found, redirecting to onboarding");
        router.replace("/onboarding");
      } else if (profile?.onboardingCompleted && inOnboarding) {
        console.log("Profile exists, redirecting to tabs");
        router.replace("/(tabs)");
      } else {
        console.log("Navigation state is correct");
      }
    } catch (error) {
      console.error("Error checking onboarding status:", error);
    } finally {
      setIsCheckingOnboarding(false);
    }
  };

  if (isCheckingOnboarding) {
    return null;
  }

  return (
    <ErrorBoundary>
      <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
        <Stack>
          <Stack.Screen name="onboarding" options={{ headerShown: false }} />
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen
            name="create-habit"
            options={{ presentation: "modal", headerShown: false }}
          />
          <Stack.Screen
            name="templates"
            options={{
              title: "Habit Templates",
              headerBackTitle: "Back",
            }}
          />
          <Stack.Screen
            name="modal"
            options={{ presentation: "modal", title: "Modal" }}
          />
        </Stack>
        <StatusBar style="auto" />
      </ThemeProvider>
    </ErrorBoundary>
  );
}
