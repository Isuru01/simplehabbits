/**
 * CheckInButton - Action button for daily habit check-ins
 * Follows platform design guidelines with proper touch targets and haptics
 */

import { useThemeColors } from '@/hooks/use-theme-colors';
import type { CheckInStatus } from '@/types/habit';
import * as Haptics from 'expo-haptics';
import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface CheckInButtonProps {
  status: CheckInStatus;
  onPress: () => void;
  disabled?: boolean;
  variant?: 'done' | 'skip';
  hasNotes?: boolean;
}

export function CheckInButton({ 
  status, 
  onPress, 
  disabled, 
  variant = 'done',
  hasNotes = false,
}: CheckInButtonProps) {
  const { colors } = useThemeColors();
  const scale = useSharedValue(1);
  
  const handlePressIn = () => {
    scale.value = withSpring(0.95, {
      damping: 15,
      stiffness: 300,
    });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, {
      damping: 15,
      stiffness: 300,
    });
  };

  const handlePress = () => {
    if (disabled) return;
    
    // Haptic feedback
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    
    onPress();
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const isPressed = status === (variant === 'done' ? 'done' : 'skipped');
  
  const buttonStyle = [
    styles.button,
    variant === 'done' 
      ? isPressed 
        ? { backgroundColor: colors.success }
        : { backgroundColor: colors.card, borderColor: colors.success }
      : isPressed 
        ? { backgroundColor: colors.disabled }
        : { backgroundColor: colors.card, borderColor: colors.border },
    disabled && styles.disabled,
  ];

  const textStyle = [
    styles.text,
    variant === 'done'
      ? isPressed 
        ? { color: colors.card }
        : { color: colors.successDark }
      : isPressed 
        ? { color: colors.card }
        : { color: colors.textSecondary },
  ];
  
  return (
    <AnimatedPressable
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled}
      style={[buttonStyle, animatedStyle]}
    >
      <View style={styles.buttonContent}>
        <Text style={textStyle}>
          {variant === 'done' ? (isPressed ? '✓ Done' : 'Done') : (isPressed ? 'Skipped' : 'Skip')}
        </Text>
        {hasNotes && isPressed && (
          <Text style={styles.notesBadge}>📝</Text>
        )}
      </View>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 44,
    paddingHorizontal: 20,
    paddingVertical: 11,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  donePressed: {
    // Applied inline with theme
  },
  doneUnpressed: {
    borderWidth: 1.5,
  },
  skipPressed: {
    // Applied inline with theme
  },
  skipUnpressed: {
    borderWidth: 1.5,
  },
  disabled: {
    opacity: 0.4,
  },
  text: {
    textAlign: 'center',
    fontWeight: '600',
    fontSize: 15,
  },
  textDonePressed: {
    // Applied inline with theme
  },
  textDoneUnpressed: {
    // Applied inline with theme
  },
  textSkipPressed: {
    // Applied inline with theme
  },
  textSkipUnpressed: {
    // Applied inline with theme
  },
  notesBadge: {
    fontSize: 14,
  },
});
