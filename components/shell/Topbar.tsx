import Link from 'next/link';
import { AudioLines, ChartNoAxesColumn, Menu, UserRound } from 'lucide-react';
import type { Ref } from 'react';
import { NAV_ITEMS, isActiveNav } from '@/lib/nav';

type Props = {
  pathname: string;
  streak: number | null;
  onOpenMenu: () => void;
  onOpenProfile: () => void;
  onOpenStats: () => void;
  menuRef: Ref<HTMLButtonElement>;
};

/**
 * "Concert Hall" top bar: logo, the main menu (desktop), streak and actions.
 * On phones and small tablets the menu lives in the slide-out sidebar instead.
 */
export function Topbar({ pathname, streak, onOpenMenu, onOpenProfile, onOpenStats, menuRef }: Props) {
  return (
    <header className="topbar">
      <button ref={menuRef} className="mobile-menu icon-button" onClick={onOpenMenu} aria-label="Open menu"><Menu size={21} /></button>
      <Link href="/" className="top-logo">
        <span className="brand-mark" aria-hidden="true"><AudioLines size={17} /></span>
        <span className="top-logo-name">cine<span lang="te" className="te-word">రాగం</span></span>
        <span className="sr-only-live"> (Cineraagam) home</span>
      </Link>
      <nav className="top-nav" aria-label="Main navigation">
        {NAV_ITEMS.map(({ href, label }) => {
          const active = isActiveNav(href, pathname);
          return (
            <Link key={href} href={href} className={active ? 'active' : undefined} aria-current={active ? 'page' : undefined}>{label}</Link>
          );
        })}
      </nav>
      <div className="top-actions">
        {streak !== null && (
          <div className="top-streak" aria-label={`${streak} day streak`}>
            <span aria-hidden="true">🔥</span><strong>{streak}</strong>
          </div>
        )}
        <button className="icon-button" aria-label="Open statistics" onClick={onOpenStats}><ChartNoAxesColumn size={19} /></button>
        <button className="icon-button" aria-label="Edit display name" onClick={onOpenProfile}><UserRound size={19} /></button>
      </div>
    </header>
  );
}
