import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import type { StackScreenProps } from '@react-navigation/stack';
import type { RootStackParamList } from '../../App';
import { theme } from '../constants/theme';
import { requestPermission } from '../utils/notifications';

type Props = StackScreenProps<RootStackParamList, 'Setup'>;

const PRESETS = [
  { label: '25m', minutes: 25 },
  { label: '45m', minutes: 45 },
  { label: '90m', minutes: 90 },
  { label: '···', minutes: null },
] as const;

export function SetupScreen({ navigation }: Props) {
  // Request notification permission silently on first visit
  useEffect(() => {
    requestPermission();
  }, []);

  const [taskName, setTaskName] = useState('');
  const [selectedMinutes, setSelectedMinutes] = useState<number | null>(25);
  const [customMinutes, setCustomMinutes] = useState('');
  const [inputFocused, setInputFocused] = useState(false);

  const isCustom = selectedMinutes === null;
  const effectiveMinutes = isCustom
    ? parseInt(customMinutes, 10) || 0
    : selectedMinutes ?? 0;
  const canStart = taskName.trim().length > 0 && effectiveMinutes > 0;

  const handleChipPress = useCallback((minutes: number | null) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedMinutes(minutes);
  }, []);

  const handleStart = useCallback(() => {
    if (!canStart) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    navigation.navigate('Focus', {
      taskName: taskName.trim(),
      durationSeconds: effectiveMinutes * 60,
    });
  }, [canStart, taskName, effectiveMinutes, navigation]);

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.appName}>MONO</Text>

          <View style={styles.taskSection}>
            <Text style={styles.label}>WHAT ARE YOU WORKING ON?</Text>
            <TextInput
              style={[styles.taskInput, inputFocused && styles.taskInputFocused]}
              value={taskName}
              onChangeText={setTaskName}
              onFocus={() => setInputFocused(true)}
              onBlur={() => setInputFocused(false)}
              placeholder="Name your session..."
              placeholderTextColor={theme.colors.textMuted}
              autoFocus
              returnKeyType="done"
              maxLength={60}
              multiline={false}
            />
          </View>

          <View style={styles.durationSection}>
            <Text style={styles.label}>HOW LONG?</Text>
            <View style={styles.chipRow}>
              {PRESETS.map(preset => {
                const isSelected = selectedMinutes === preset.minutes;
                return (
                  <TouchableOpacity
                    key={preset.label}
                    style={[styles.chip, isSelected && styles.chipSelected]}
                    onPress={() => handleChipPress(preset.minutes)}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>
                      {preset.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {isCustom && (
              <View style={styles.customRow}>
                <TextInput
                  style={styles.customInput}
                  value={customMinutes}
                  onChangeText={setCustomMinutes}
                  placeholder="0"
                  placeholderTextColor={theme.colors.textMuted}
                  keyboardType="number-pad"
                  maxLength={3}
                  autoFocus
                />
                <Text style={styles.customUnit}>min</Text>
              </View>
            )}
          </View>

          <TouchableOpacity
            style={[styles.startButton, !canStart && styles.startButtonDisabled]}
            onPress={handleStart}
            disabled={!canStart}
            activeOpacity={0.85}
          >
            <Text style={[styles.startText, !canStart && styles.startTextDisabled]}>
              START
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  flex: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.xl,
    paddingBottom: theme.spacing.xl,
    justifyContent: 'space-between',
  },
  appName: {
    fontSize: 13,
    fontWeight: '700',
    color: theme.colors.accent,
    letterSpacing: 6,
    marginBottom: theme.spacing.xxl,
    textAlign: 'center',
  },
  taskSection: {
    marginBottom: theme.spacing.xl,
  },
  label: {
    fontSize: theme.typography.labelSize,
    fontWeight: theme.typography.labelWeight,
    color: theme.colors.textMuted,
    letterSpacing: 3,
    marginBottom: theme.spacing.sm,
  },
  taskInput: {
    fontSize: 28,
    fontWeight: '700',
    color: theme.colors.text,
    paddingVertical: theme.spacing.sm,
    borderBottomWidth: 2,
    borderBottomColor: theme.colors.border,
  },
  taskInputFocused: {
    borderBottomColor: theme.colors.accent,
  },
  durationSection: {
    marginBottom: theme.spacing.xxl,
  },
  chipRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    marginTop: theme.spacing.sm,
  },
  chip: {
    flex: 1,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.radius.chip,
    backgroundColor: theme.colors.chip,
    alignItems: 'center',
  },
  chipSelected: {
    backgroundColor: theme.colors.accent,
  },
  chipText: {
    fontSize: 15,
    fontWeight: '700',
    color: theme.colors.textMuted,
    letterSpacing: 1,
  },
  chipTextSelected: {
    color: theme.colors.text,
  },
  customRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: theme.spacing.md,
    gap: theme.spacing.xs,
  },
  customInput: {
    fontSize: 48,
    fontWeight: '800',
    color: theme.colors.text,
    minWidth: 80,
    borderBottomWidth: 2,
    borderBottomColor: theme.colors.accent,
    paddingBottom: 4,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  customUnit: {
    fontSize: 20,
    fontWeight: '600',
    color: theme.colors.textMuted,
  },
  startButton: {
    backgroundColor: theme.colors.accent,
    borderRadius: theme.radius.button,
    paddingVertical: theme.spacing.md,
    alignItems: 'center',
  },
  startButtonDisabled: {
    backgroundColor: theme.colors.chip,
  },
  startText: {
    fontSize: theme.typography.buttonSize,
    fontWeight: theme.typography.buttonWeight,
    color: theme.colors.text,
    letterSpacing: 4,
  },
  startTextDisabled: {
    color: theme.colors.textMuted,
  },
});
