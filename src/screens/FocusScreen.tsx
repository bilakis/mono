import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Animated, View, Text, StyleSheet, Modal, TouchableOpacity, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useKeepAwake } from 'expo-keep-awake';
import * as Haptics from 'expo-haptics';
import type { StackScreenProps } from '@react-navigation/stack';
import type { RootStackParamList } from '../../App';
import { useTimer } from '../hooks/useTimer';
import { TimerDisplay } from '../components/TimerDisplay';
import { CircularRing } from '../components/CircularRing';
import { scheduleSessionEnd, cancelNotification } from '../utils/notifications';
import { theme } from '../constants/theme';

type Props = StackScreenProps<RootStackParamList, 'Focus'>;

const LONG_PRESS_DURATION = 1500;
// Fill ~85% of screen width, capped at 360px
const RING_SIZE = Math.min(Dimensions.get('window').width * 0.85, 360);

export function FocusScreen({ route, navigation }: Props) {
  const { taskName, durationSeconds } = route.params;
  const [showConfirm, setShowConfirm] = useState(false);
  const notificationIdRef = useRef<string | null>(null);

  useKeepAwake();

  const handleComplete = useCallback(
    (didComplete: boolean) => {
      navigation.replace('Done', { taskName, durationSeconds, didComplete });
    },
    [navigation, taskName, durationSeconds]
  );

  const { secondsRemaining, status, start, giveUp } = useTimer(handleComplete);

  // Start timer and schedule end notification on mount
  useEffect(() => {
    start(durationSeconds);
    scheduleSessionEnd(taskName, durationSeconds).then(id => {
      notificationIdRef.current = id;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Haptic countdown — last 10 seconds
  useEffect(() => {
    if (status !== 'running') return;
    if (secondsRemaining <= 0 || secondsRemaining > 10) return;

    if (secondsRemaining <= 3) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } else {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  }, [secondsRemaining, status]);

  // Hold progress bar
  const holdProgress = useRef(new Animated.Value(0)).current;
  const holdAnimRef = useRef<Animated.CompositeAnimation | null>(null);

  const handlePressIn = useCallback(() => {
    holdAnimRef.current = Animated.timing(holdProgress, {
      toValue: 1,
      duration: LONG_PRESS_DURATION,
      useNativeDriver: false,
    });
    holdAnimRef.current.start();
  }, [holdProgress]);

  const handlePressOut = useCallback(() => {
    holdAnimRef.current?.stop();
    Animated.timing(holdProgress, {
      toValue: 0,
      duration: 250,
      useNativeDriver: false,
    }).start();
  }, [holdProgress]);

  const handleLongPress = useCallback(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    setShowConfirm(true);
  }, []);

  const holdBarWidth = holdProgress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  const handleConfirmGiveUp = useCallback(() => {
    setShowConfirm(false);
    cancelNotification(notificationIdRef.current);
    giveUp();
  }, [giveUp]);

  const progressPct = durationSeconds > 0
    ? (durationSeconds - secondsRemaining) / durationSeconds
    : 0;

  return (
    <SafeAreaView style={styles.container}>
      {/* Task name at top */}
      <Text style={styles.taskName} numberOfLines={2}>
        {taskName}
      </Text>

      {/* Circular ring + timer centered */}
      <View style={styles.timerArea}>
        <View style={styles.ringWrapper}>
          <CircularRing progress={progressPct} size={RING_SIZE} strokeWidth={4} />
          <View style={styles.timerOverlay}>
            <TimerDisplay
              secondsRemaining={secondsRemaining}
              isRunning={status === 'running'}
            />
          </View>
        </View>
      </View>

      {/* Give Up — requires 1.5s hold */}
      <View style={styles.giveUpArea}>
        <TouchableOpacity
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          onLongPress={handleLongPress}
          delayLongPress={LONG_PRESS_DURATION}
          activeOpacity={1}
        >
          <View style={styles.holdZone}>
            <View style={styles.holdBarTrack}>
              <Animated.View style={[styles.holdBarFill, { width: holdBarWidth }]} />
            </View>
            <Text style={styles.holdLabel}>hold to give up</Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* Confirmation modal */}
      <Modal visible={showConfirm} transparent animationType="fade">
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>Give up?</Text>
            <Text style={styles.modalBody}>
              This session will be marked incomplete.
            </Text>
            <TouchableOpacity
              style={styles.keepGoingBtn}
              onPress={() => setShowConfirm(false)}
            >
              <Text style={styles.keepGoingText}>Keep Going</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.giveUpBtn}
              onPress={handleConfirmGiveUp}
            >
              <Text style={styles.giveUpText}>Give Up</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
    paddingHorizontal: theme.spacing.lg,
  },
  taskName: {
    fontSize: theme.typography.taskNameSize,
    fontWeight: theme.typography.taskNameWeight,
    color: theme.colors.accent,
    marginTop: theme.spacing.xl,
    letterSpacing: 0.5,
    textAlign: 'center',
  },
  timerArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ringWrapper: {
    width: RING_SIZE,
    height: RING_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timerOverlay: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  giveUpArea: {
    paddingBottom: theme.spacing.lg,
    alignItems: 'center',
  },
  holdZone: {
    alignItems: 'center',
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.xl,
    gap: theme.spacing.xs,
  },
  holdBarTrack: {
    width: 120,
    height: 2,
    backgroundColor: theme.colors.border,
    borderRadius: 1,
    overflow: 'hidden',
  },
  holdBarFill: {
    height: '100%',
    backgroundColor: theme.colors.accent,
    borderRadius: 1,
  },
  holdLabel: {
    fontSize: 11,
    fontWeight: '500',
    color: theme.colors.textMuted,
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.lg,
  },
  modal: {
    backgroundColor: theme.colors.surface,
    borderRadius: 20,
    padding: theme.spacing.lg,
    width: '100%',
    gap: theme.spacing.sm,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: theme.colors.text,
    marginBottom: 4,
  },
  modalBody: {
    fontSize: 15,
    color: theme.colors.textMuted,
    marginBottom: theme.spacing.md,
    lineHeight: 22,
  },
  keepGoingBtn: {
    backgroundColor: theme.colors.accent,
    borderRadius: theme.radius.button,
    paddingVertical: theme.spacing.md,
    alignItems: 'center',
  },
  keepGoingText: {
    fontSize: theme.typography.buttonSize,
    fontWeight: theme.typography.buttonWeight,
    color: theme.colors.text,
    letterSpacing: 1,
  },
  giveUpBtn: {
    paddingVertical: theme.spacing.md,
    alignItems: 'center',
  },
  giveUpText: {
    fontSize: 15,
    fontWeight: '600',
    color: theme.colors.textMuted,
    letterSpacing: 1,
  },
});
