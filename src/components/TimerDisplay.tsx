import React, { useEffect, useRef } from 'react';
import { Animated, Text, StyleSheet } from 'react-native';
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
  const scale = useRef(new Animated.Value(1)).current;
  const loopRef = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    if (isRunning) {
      loopRef.current = Animated.loop(
        Animated.sequence([
          Animated.timing(scale, { toValue: 1.02, duration: 1200, useNativeDriver: true }),
          Animated.timing(scale, { toValue: 1.0, duration: 1200, useNativeDriver: true }),
        ])
      );
      loopRef.current.start();
    } else {
      loopRef.current?.stop();
      Animated.timing(scale, { toValue: 1.0, duration: 300, useNativeDriver: true }).start();
    }
  }, [isRunning]);

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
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
