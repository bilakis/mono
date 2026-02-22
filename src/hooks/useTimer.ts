import { useState, useRef, useCallback, useEffect } from 'react';

export type TimerStatus = 'idle' | 'running' | 'done' | 'abandoned';

interface UseTimerReturn {
  secondsRemaining: number;
  totalSeconds: number;
  progress: number;
  status: TimerStatus;
  start: (seconds: number) => void;
  giveUp: () => void;
}

export function useTimer(onComplete: (didComplete: boolean) => void): UseTimerReturn {
  const [secondsRemaining, setSecondsRemaining] = useState(0);
  const [totalSeconds, setTotalSeconds] = useState(0);
  const [status, setStatus] = useState<TimerStatus>('idle');

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const clearTimer = useCallback(() => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const start = useCallback((seconds: number) => {
    clearTimer();
    setTotalSeconds(seconds);
    setSecondsRemaining(seconds);
    setStatus('running');

    intervalRef.current = setInterval(() => {
      setSecondsRemaining(prev => {
        if (prev <= 1) {
          clearInterval(intervalRef.current!);
          intervalRef.current = null;
          setStatus('done');
          setTimeout(() => onCompleteRef.current(true), 0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, [clearTimer]);

  const giveUp = useCallback(() => {
    clearTimer();
    setStatus('abandoned');
    onCompleteRef.current(false);
  }, [clearTimer]);

  useEffect(() => {
    return () => clearTimer();
  }, [clearTimer]);

  const progress = totalSeconds > 0
    ? (totalSeconds - secondsRemaining) / totalSeconds
    : 0;

  return { secondsRemaining, totalSeconds, progress, status, start, giveUp };
}
