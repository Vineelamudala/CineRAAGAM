import { DM_Mono, DM_Sans, Noto_Sans_Telugu, Playfair_Display } from 'next/font/google';

// next/font downloads these at build time and serves them from our own
// origin: no runtime requests to Google, nothing leaks visitors' IPs.
export const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-dm-sans',
  display: 'swap',
});

export const dmMono = DM_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-dm-mono',
  display: 'swap',
});

// Telugu letters in the brand name (రాగం), so they look the same on every phone.
// Only the Telugu subset is shipped (small), and only where it is used.
export const notoTelugu = Noto_Sans_Telugu({
  subsets: ['telugu'],
  weight: ['600', '700'],
  variable: '--font-telugu',
  display: 'swap',
  preload: false,
});

export const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-playfair',
  display: 'swap',
});
