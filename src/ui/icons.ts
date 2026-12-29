/** Hand-drawn 24×24 stroke icons for the menus (plan P8), drawn in the text colour. */
const svg = (paths: string) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;

const solid = (path: string) =>
  `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${path}"/></svg>`;

export const ICONS = {
  previousSong: solid('M4 5h3v14H4z M20 5v14L8 12z'),
  stopMusic: solid('M5 5h14v14H5z'),
  playMusic: solid('M6 4v16l14-8z'),
  nextSong: solid('M17 5h3v14h-3z M4 5v14l12-7z'),
  waveLab: svg('<path d="M9 3h6"/><path d="M10 3v6.2L4.6 18.4A1.7 1.7 0 0 0 6.1 21h11.8a1.7 1.7 0 0 0 1.5-2.6L14 9.2V3"/><path d="M7.2 15.5c1.6-.9 3.2.9 4.8 0s3.2-.9 4.8 0"/>'),
  settings: svg('<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>'),
  pause: svg('<path d="M9 5v14M15 5v14"/>'),
  back: svg('<path d="M14.5 5.5 8 12l6.5 6.5"/>'),
  sound: svg('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>'),
  muted: svg('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="m16 9.5 5 5M21 9.5l-5 5"/>'),
  // The Wave Lab's toolbar (spec L1).
  follow: svg('<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/>'),
  play: svg('<path d="M8 5.5v13l10-6.5z"/>'),
  step: svg('<path d="M7 5.5v13l8-6.5z"/><path d="M18 5v14"/>'),
  eye: svg('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>'),
} as const;

export type IconName = keyof typeof ICONS;
