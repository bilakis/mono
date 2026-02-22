import React, { useEffect } from 'react';
import { Text, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { theme } from '../constants/theme';

interface TimerDisplayProps {
  secondsRemaining: number;
  isRunning: boolean;
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function TimerDisplay({ secondsRemaining, isRunning }: TimerDisplayProps) {
  const scale = useSharedValue(1);

  useEffect(() => {
    if (isRunning) {
      scale.value = withRepeat(
        withSequence(
          withTiming(1.02, { duration: 1200, easing: Easing.inOut(Easing.sin) }),
          withTiming(1.0, { duration: 1200, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        false
      );
    } else {
      scale.value = withTiming(1.0, { duration: 300 });
    }
  }, [isRunning, scale]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={animatedStyle}>
      <Text style={styles.timerText}>
        {formatTime(secondsRemaining)}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  timerText: {
    fontSize: theme.typography.timerSize,
    fontWeight: theme.typography.timerWeight,
    color: theme.colors.text,
    fontVariant: ['tabular-nums'],
    letterSpacing: 2,
  },
});
