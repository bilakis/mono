import React, { useEffect, useRef } from 'react';
import { Animated, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import type { StackScreenProps } from '@react-navigation/stack';
import type { RootStackParamList } from '../../App';
import { theme } from '../constants/theme';

type Props = StackScreenProps<RootStackParamList, 'Done'>;

function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m} min`;
}

export function DoneScreen({ route, navigation }: Props) {
  const { taskName, durationSeconds, didComplete } = route.params;

  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(24)).current;

  useEffect(() => {
    if (didComplete) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 500, delay: 80, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: 0, duration: 500, delay: 80, useNativeDriver: true }),
    ]).start();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <Animated.View style={[styles.content, { opacity, transform: [{ translateY }] }]}>

        <View style={styles.top}>
          <Text style={styles.statusLabel}>
            {didComplete ? 'SESSION COMPLETE' : 'SESSION ENDED'}
          </Text>
          <Text style={styles.headline}>
            {didComplete ? 'DONE.' : 'STOPPED.'}
          </Text>
        </View>

        <View style={styles.statsBlock}>
          <Text style={styles.statsTask}>{taskName}</Text>
          <Text style={styles.statsDuration}>{formatDuration(durationSeconds)}</Text>
        </View>

        <TouchableOpacity
          style={[styles.restartButton, didComplete && styles.restartButtonComplete]}
          onPress={() => navigation.popToTop()}
          activeOpacity={0.85}
        >
          <Text style={styles.restartText}>START ANOTHER</Text>
        </TouchableOpacity>

      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
    paddingHorizontal: theme.spacing.lg,
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
    paddingTop: theme.spacing.xxl,
    paddingBottom: theme.spacing.xl,
  },
  top: {
    gap: theme.spacing.sm,
  },
  statusLabel: {
    fontSize: theme.typography.labelSize,
    fontWeight: theme.typography.labelWeight,
    color: theme.colors.accent,
    letterSpacing: 4,
  },
  headline: {
    fontSize: 72,
    fontWeight: '900',
    color: theme.colors.text,
    letterSpacing: -2,
    lineHeight: 76,
  },
  statsBlock: {
    gap: theme.spacing.xs,
  },
  statsTask: {
    fontSize: 22,
    fontWeight: '700',
    color: theme.colors.text,
  },
  statsDuration: {
    fontSize: 15,
    fontWeight: '500',
    color: theme.colors.textMuted,
    letterSpacing: 1,
  },
  restartButton: {
    backgroundColor: theme.colors.chip,
    borderRadius: theme.radius.button,
    paddingVertical: theme.spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  restartButtonComplete: {
    backgroundColor: theme.colors.accent,
    borderColor: theme.colors.accent,
  },
  restartText: {
    fontSize: theme.typography.buttonSize,
    fontWeight: theme.typography.buttonWeight,
    color: theme.colors.text,
    letterSpacing: 4,
  },
});
