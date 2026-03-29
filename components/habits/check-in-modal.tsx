/**
 * Check-in Modal
 * Modal for checking in with optional notes
 */

import { useThemeColors } from '@/hooks/use-theme-colors';
import type { CheckInStatus } from '@/types/habit';
import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Animated, { FadeIn, FadeOut, SlideInDown, SlideOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface CheckInModalProps {
  visible: boolean;
  habitName: string;
  currentStatus?: CheckInStatus;
  existingNotes?: string;
  onCheckIn: (status: CheckInStatus, notes?: string) => void;
  onClose: () => void;
}

export function CheckInModal({
  visible,
  habitName,
  currentStatus,
  existingNotes,
  onCheckIn,
  onClose,
}: CheckInModalProps) {
  const { colors, isDark } = useThemeColors();
  const [notes, setNotes] = useState(existingNotes || '');
  const [selectedStatus, setSelectedStatus] = useState<CheckInStatus | null>(null);
  const insets = useSafeAreaInsets();

  const handleCheckIn = (status: CheckInStatus) => {
    setSelectedStatus(status);
    // Small delay for visual feedback
    setTimeout(() => {
      onCheckIn(status, notes.trim() || undefined);
      setNotes('');
      setSelectedStatus(null);
      onClose();
    }, 150);
  };

  const handleClose = () => {
    setNotes('');
    setSelectedStatus(null);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={handleClose}
      statusBarTranslucent
    >
      <Animated.View entering={FadeIn.duration(250)} exiting={FadeOut.duration(200)} style={styles.overlay}>
        <Pressable style={styles.overlayTouchable} onPress={handleClose} />
        
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.keyboardView}
        >
          <Animated.View
            entering={SlideInDown.springify().damping(20).mass(0.8)}
            exiting={SlideOutDown.springify().damping(20)}
            style={[
              styles.modalContent,
              { 
                backgroundColor: colors.card,
                paddingBottom: Math.max(insets.bottom + 16, 24) 
              }
            ]}
          >
            {/* Header */}
            <View style={styles.header}>
              <View style={[styles.handle, { backgroundColor: colors.border }]} />
              <Text style={[styles.title, { color: colors.text }]}>Check In</Text>
              <Text style={[styles.habitName, { color: colors.textSecondary }]} numberOfLines={2}>
                {habitName}
              </Text>
            </View>

            {/* Notes Input */}
            <View style={styles.notesContainer}>
              <Text style={[styles.notesLabel, { color: colors.text }]}>
                Add a note (optional)
              </Text>
              <TextInput
                value={notes}
                onChangeText={setNotes}
                placeholder="How did it go? Any thoughts?"
                placeholderTextColor={colors.textTertiary}
                style={[
                  styles.notesInput,
                  { 
                    backgroundColor: colors.cardSecondary,
                    color: colors.text,
                    borderColor: colors.border
                  }
                ]}
                multiline
                maxLength={200}
                textAlignVertical="top"
              />
              <Text style={[styles.charCount, { color: colors.textTertiary }]}>{notes.length}/200</Text>
            </View>

            {/* Action Buttons */}
            <View style={styles.actions}>
              <Pressable
                onPress={() => handleCheckIn('done')}
                disabled={selectedStatus !== null}
                style={({ pressed }) => [
                  styles.actionButton,
                  styles.doneButton,
                  pressed && styles.buttonPressed,
                  selectedStatus === 'done' && styles.buttonSelected,
                ]}
              >
                <View style={styles.buttonContent}>
                  <Ionicons name="checkmark-circle" size={20} color="#ffffff" />
                  <Text style={styles.doneButtonText}>
                    {selectedStatus === 'done' ? 'Checking in...' : 'Done'}
                  </Text>
                </View>
              </Pressable>

              <Pressable
                onPress={() => handleCheckIn('skipped')}
                disabled={selectedStatus !== null}
                style={({ pressed }) => [
                  styles.actionButton,
                  styles.skipButton,
                  { backgroundColor: colors.cardSecondary, borderColor: colors.border },
                  pressed && styles.buttonPressed,
                  selectedStatus === 'skipped' && styles.buttonSelected,
                ]}
              >
                <View style={styles.buttonContent}>
                  <Ionicons name="close-circle-outline" size={20} color={colors.textSecondary} />
                  <Text style={[styles.skipButtonText, { color: colors.textSecondary }]}>
                    {selectedStatus === 'skipped' ? 'Skipping...' : 'Skip'}
                  </Text>
                </View>
              </Pressable>
            </View>

            {/* Cancel Button */}
            <Pressable
              onPress={handleClose}
              style={({ pressed }) => [
                styles.cancelButton,
                pressed && styles.cancelButtonPressed,
              ]}
            >
              <Text style={[styles.cancelButtonText, { color: colors.textSecondary }]}>Cancel</Text>
            </Pressable>
          </Animated.View>
        </KeyboardAvoidingView>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  overlayTouchable: {
    flex: 1,
  },
  keyboardView: {
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 24,
    paddingTop: 8,
    maxHeight: '80%',
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: '#d1d5db',
    borderRadius: 2,
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 8,
  },
  habitName: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
  },
  notesContainer: {
    marginBottom: 24,
  },
  notesLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  notesInput: {
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#111827',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    minHeight: 100,
  },
  charCount: {
    fontSize: 12,
    color: '#9ca3af',
    textAlign: 'right',
    marginTop: 4,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  buttonPressed: {
    transform: [{ scale: 0.97 }],
  },
  buttonSelected: {
    opacity: 0.6,
  },
  doneButton: {
    backgroundColor: '#10b981',
  },
  doneButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  skipButton: {
    backgroundColor: '#f3f4f6',
    borderWidth: 1,
    borderColor: '#d1d5db',
  },
  skipButtonText: {
    color: '#4b5563',
    fontSize: 16,
    fontWeight: '600',
  },
  cancelButton: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  cancelButtonPressed: {
    opacity: 0.5,
  },
  cancelButtonText: {
    fontSize: 16,
    color: '#6b7280',
  },
});
