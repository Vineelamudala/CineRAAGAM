'use client';

import { useNow } from '@/lib/hooks/useNow';
import { formatCountdown, msUntilNextIstMidnight } from '@/lib/time/ist';

/** Live countdown to the next daily challenge (00:00 IST), shown as a small pill. */
export function Countdown() {
  const now = useNow();
  const text = now === null ? '--:--:--' : formatCountdown(msUntilNextIstMidnight(now));

  return (
    <div className="countdown-pill">
      <span>Next movie in</span>
      {/* Not a live region: announcing every second would be noisy. */}
      <strong role="timer" aria-label={`Next challenge at midnight India time, in ${text}`}>{text}</strong>
    </div>
  );
}
