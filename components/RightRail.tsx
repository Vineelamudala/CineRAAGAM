'use client';

import Link from 'next/link';
import { RailWeek } from '@/components/WeekStrip';
import { useStats } from '@/lib/player/StatsProvider';

/** Player snapshot under the game ("Concert Hall" stats strip): streak, weekly rank, win rate and this week. */
export function RightRail() {
  const { stats } = useStats();
  const dash = '—';
  return (
    <aside className="stats-strip" aria-label="Your snapshot">
      <div className="strip-tiles">
        <div className="strip-tile">
          <strong>{stats ? <>{stats.current_streak} <span aria-hidden="true">🔥</span></> : dash}</strong>
          <span>Streak</span>
        </div>
        <div className="strip-tile">
          <strong>{stats?.week_rank ? <>#{stats.week_rank}<span className="sr-only-live"> rank</span></> : dash}</strong>
          <span>This week</span>
        </div>
        <div className="strip-tile">
          <strong>{stats?.win_rate != null ? `${stats.win_rate}%` : dash}</strong>
          <span>Win rate</span>
        </div>
      </div>
      <div className="strip-week">
        <RailWeek week={stats?.week} />
        <p>{stats ? `${stats.week_points} ${stats.week_points === 1 ? 'point' : 'points'} this week.` : 'One new soundtrack every day.'} <Link className="rail-link" href="/stats">View all statistics <span aria-hidden="true">→</span></Link></p>
      </div>
    </aside>
  );
}
