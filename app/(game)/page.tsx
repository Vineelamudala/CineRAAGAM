import type { Metadata } from 'next';
import { Countdown } from '@/components/Countdown';
import { DailyGame } from '@/components/game/DailyGame';
import { RightRail } from '@/components/RightRail';

// The home page is the one main address search engines should show.
export const metadata: Metadata = { alternates: { canonical: '/' } };

/** "Concert Hall": a centred masthead, then one centred stage with the game and your stats below it. */
export default function TodayPage() {
  return (
    <>
      <header className="hero-masthead">
        {/* The brand written like the logo: "cine" + రాగం (raagam) in Telugu. */}
        <h1 className="hero-brand">cine<span lang="te" className="te-word">రాగం</span><span className="sr-only-live"> (Cineraagam)</span></h1>
        <div className="eyebrow">
          <span className="eyebrow-line" aria-hidden="true" /> THE DAILY TELUGU MUSIC CHALLENGE <span className="eyebrow-line" aria-hidden="true" />
        </div>
        <p className="welcome-copy">Three music clues. One Telugu movie. How well do you know your cinema?</p>
        <Countdown />
        {/* Asked for by the owner so new players know how a day works. */}
        <p className="how-line">3 BGMs / song interludes from one Telugu movie, played one by one, from hard to easy.</p>
      </header>

      <div className="stage">
        <DailyGame />
        <RightRail />
      </div>

      {/* The quote is on the Today page only. */}
      <figure className="quote-band">
        <blockquote lang="te">ప్రతి రాగం ఒక జ్ఞాపకం.</blockquote>
        <figcaption>Every tune is a memory.</figcaption>
      </figure>
    </>
  );
}
