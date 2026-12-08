import { useEffect, useState } from 'react';

export type CountdownStatus = 'UPCOMING' | 'LIVE' | 'ENDED';

export interface EventCountdownState {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  status: CountdownStatus;
}

const computeCountdown = (
  startAt?: string | Date | null,
  endAt?: string | Date | null
): EventCountdownState => {
  if (!startAt) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, status: 'UPCOMING' };
  }

  const startMs = new Date(startAt).getTime();
  if (Number.isNaN(startMs)) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, status: 'UPCOMING' };
  }

  const endMs = endAt ? new Date(endAt).getTime() : NaN;
  const now = Date.now();
  const diff = startMs - now;

  if (diff > 0) {
    return {
      days: Math.floor(diff / (1000 * 60 * 60 * 24)),
      hours: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
      minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
      seconds: Math.floor((diff % (1000 * 60)) / 1000),
      status: 'UPCOMING',
    };
  }

  if (!Number.isNaN(endMs) && now > endMs) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, status: 'ENDED' };
  }

  return { days: 0, hours: 0, minutes: 0, seconds: 0, status: 'LIVE' };
};

/**
 * Live 1-second countdown targeting `startAt` with automatic cleanup and
 * `UPCOMING` | `LIVE` | `ENDED` status transitions.
 */
export const useEventCountdown = (
  startAt?: string | Date | null,
  endAt?: string | Date | null
): EventCountdownState => {
  const [countdown, setCountdown] = useState<EventCountdownState>(() =>
    computeCountdown(startAt, endAt)
  );

  useEffect(() => {
    const initial = computeCountdown(startAt, endAt);
    setCountdown(initial);

    if (initial.status === 'ENDED') {
      return undefined;
    }

    const interval = setInterval(() => {
      const next = computeCountdown(startAt, endAt);
      setCountdown(next);
      if (next.status === 'ENDED') {
        clearInterval(interval);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [startAt, endAt]);

  return countdown;
};
