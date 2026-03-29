/**
 * Hook to get theme-aware colors with manual theme selection support
 */

import { Colors, type ColorScheme, type Theme } from '@/constants/colors';
import { loadTheme, saveTheme } from '@/lib/storage';
import { useEffect, useState } from 'react';
import { useColorScheme as useRNColorScheme } from 'react-native';

let globalThemePreference: Theme | null = null;
let listeners: Array<(theme: Theme) => void> = [];

export function useThemeColors() {
  const systemColorScheme = useRNColorScheme() as ColorScheme;
  const [themePreference, setThemePreference] = useState<Theme | null>(globalThemePreference);

  // Load saved theme preference on mount
  useEffect(() => {
    loadTheme().then((savedTheme) => {
      if (savedTheme && savedTheme !== globalThemePreference) {
        globalThemePreference = savedTheme;
        setThemePreference(savedTheme);
      }
    });
  }, []);

  // Listen for theme changes
  useEffect(() => {
    const listener = (theme: Theme) => setThemePreference(theme);
    listeners.push(listener);
    return () => {
      listeners = listeners.filter((l) => l !== listener);
    };
  }, []);

  // Determine active color scheme
  const activeTheme = themePreference || 'system';
  const colorScheme: ColorScheme =
    activeTheme === 'system' ? systemColorScheme || 'light' : activeTheme;
  
  const isDark = colorScheme === 'dark';

  // Function to change theme
  const setTheme = async (newTheme: Theme) => {
    globalThemePreference = newTheme;
    await saveTheme(newTheme);
    listeners.forEach((listener) => listener(newTheme));
  };

  return {
    colors: Colors[colorScheme] || Colors.light,
    isDark,
    colorScheme,
    theme: activeTheme,
    setTheme,
  };
}
