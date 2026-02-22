import React, { useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  Easing,
} from 'react-native-reanimated';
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

  const opacity = useSharedValue(0);
  const translateY = useSharedValue(24);

  useEffect(() => {
    if (didComplete) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    opacity.value = withDelay(80, withTiming(1, { duration: 500 }));
    translateY.value = withDelay(
      80,
      withTiming(0, { duration: 500, easing: Easing.out(Easing.cubic) })
    );
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <SafeAreaView style={styles.container}>
      <Animated.View style={[styles.content, animatedStyle]}>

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
          style={styles.restartButton}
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
  restartText: {
    fontSize: theme.typography.buttonSize,
    fontWeight: theme.typography.buttonWeight,
    color: theme.colors.text,
    letterSpacing: 4,
  },
});
