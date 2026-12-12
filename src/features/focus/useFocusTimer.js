import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform, Vibration } from 'react-native';

import { nextPhase } from '@/lib/focus';

/**
 * The Pomodoro timer's brain: focus → break → focus …, with a long break
 * after every 4th focus session.
 *
 * It keeps the moment the phase ENDS (a clock time) rather than counting
 * seconds, so the countdown is still right after the phone was locked or
 * the app was in the background.
 *
 * `onFocusEnd({ completed, focusedSeconds, startedAt, endedAt })` runs when
 * a focus session finishes (completed) or is skipped after at least a
 * minute (not completed). Breaks aren't reported.
 * `speed` (preview only) makes the timer run faster for demos.
 */
export default function useFocusTimer({ minutes, breakMinutes, longBreakMinutes, onFocusEnd, speed = 1 }) {
  const minuteMs = 60000 / speed;
  const lengthOf = useCallback(
    (phase) => (phase === 'focus' ? minutes : phase === 'break' ? breakMinutes : longBreakMinutes) * minuteMs,
    [minutes, breakMinutes, longBreakMinutes, minuteMs],
  );

  const [phase, setPhase] = useState('focus'); // 'focus' | 'break' | 'longBreak'
  const [status, setStatus] = useState('idle'); // 'idle' | 'running' | 'paused'
  const [left, setLeft] = useState(() => minutes * minuteMs);
  const [doneThisSitting, setDoneThisSitting] = useState(0);
  const endsAt = useRef(null);
  const startedAt = useRef(null);

  // Always read the latest values inside the interval.
  const latest = useRef();
  latest.current = { phase, left, doneThisSitting, onFocusEnd, lengthOf, speed };

  const finish = useCallback((completed) => {
    const { phase: p, left: l, doneThisSitting: done, onFocusEnd: report, lengthOf: len, speed: sp } = latest.current;
    const remaining = completed ? 0 : l;
    let count = done;
    if (p === 'focus') {
      // Real seconds focused, so a sped-up preview still saves believable numbers.
      const focusedSeconds = Math.round(((len('focus') - remaining) / 1000) * sp);
      if (completed) count = done + 1;
      if (completed || focusedSeconds >= 60) {
        report?.({ completed, focusedSeconds, startedAt: startedAt.current ?? new Date(), endedAt: new Date() });
      }
      setDoneThisSitting(count);
    }
    if (completed && Platform.OS !== 'web') Vibration.vibrate([0, 300, 150, 300]);
    const next = p === 'focus' ? (completed ? nextPhase('focus', count) : 'break') : 'focus';
    endsAt.current = null;
    startedAt.current = null;
    setPhase(next);
    setLeft(len(next));
    setStatus('idle');
  }, []);

  // While running, check the clock four times a second.
  useEffect(() => {
    if (status !== 'running') return undefined;
    const tick = () => {
      const remaining = endsAt.current - Date.now();
      if (remaining <= 0) finish(true);
      else setLeft(remaining);
    };
    tick();
    const timer = setInterval(tick, 250);
    return () => clearInterval(timer);
  }, [status, finish]);

  function start() {
    if (status === 'running') return;
    if (!startedAt.current) startedAt.current = new Date();
    endsAt.current = Date.now() + left;
    setStatus('running');
  }

  function pause() {
    if (status !== 'running') return;
    setLeft(Math.max(0, endsAt.current - Date.now()));
    endsAt.current = null;
    setStatus('paused');
  }

  /** Start the current phase again from the top (nothing is saved). */
  function reset() {
    endsAt.current = null;
    startedAt.current = null;
    setLeft(lengthOf(phase));
    setStatus('idle');
  }

  /** Jump to the next phase. Skipping focus early saves the time so far. */
  function skip() {
    if (status === 'running') latest.current.left = Math.max(0, endsAt.current - Date.now());
    finish(false);
  }

  return {
    phase,
    status,
    left,
    length: lengthOf(phase),
    doneThisSitting,
    start,
    pause,
    reset,
    skip,
  };
}
