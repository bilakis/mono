import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { theme } from '../constants/theme';

interface CircularRingProps {
  progress: number; // 0 (start) → 1 (done)
  size?: number;
  strokeWidth?: number;
}

export function CircularRing({
  progress,
  size = 300,
  strokeWidth = 5,
}: CircularRingProps) {
  const radius = (size / 2) - strokeWidth / 2;
  const circumference = 2 * Math.PI * radius;
  // As progress goes 0→1 (time elapsed), the arc shrinks
  const dashOffset = circumference * progress;

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      {/* scaleX: -1 reverses arc direction (right-to-left / counterclockwise) */}
      <Svg
        width={size}
        height={size}
        style={[StyleSheet.absoluteFill, { transform: [{ scaleX: -1 }] }]}
      >
        {/* Track — full circle, dim */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={theme.colors.border}
          strokeWidth={strokeWidth}
          fill="none"
        />
        {/* Progress arc — shrinks as time passes */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={theme.colors.accent}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
          // Start from 12 o'clock
          rotation="-90"
          origin={`${size / 2}, ${size / 2}`}
        />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
