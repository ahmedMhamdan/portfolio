// Interface strings in one place, in English and Arabic (QR-08; the Arabic version, 2026-12-07). Station content
// lives in src/content/stations/ (English) and src/content/ar/stations/ (Arabic); this file holds only the radio's
// own labels. Pages and components pick their language's table with strings(lang); the client scripts read the
// page's language from <html lang> (src/scripts/lang.ts). The LCD's lamps and units (FM, MHz, TUNED, AFC) and the
// player's DIAL FX stay in English in both, as on a real radio (Ahmed, 2026-12-07).
import type { Lang } from './i18n';

const en = {
  siteName: 'Ahmed Hamdan',
  siteRole: 'Cybersecurity · Full-stack',
  siteTagline: 'Cybersecurity graduate and full-stack developer',
  // The home page's description for search results and link previews.
  siteDescription:
    'Ahmed Hamdan, cybersecurity graduate and full-stack developer. I build web apps with Laravel and React, with security designed in from the start.',
  // The text alternative of a station's link-preview card (src/og/card.ts).
  cardAlt:
    'A radio display tuned to {freq} MHz, {station}, above the name Ahmed Hamdan and the words cybersecurity graduate and full-stack developer.',
  // A long read's card without a station (src/og/card.ts).
  readCardAlt: 'A radio display reading {key}, above the name Ahmed Hamdan and the words cybersecurity graduate and full-stack developer.',
  // The manual (src/content/reads/manual.md; in Arabic since 2026-12-08): linked from the footer and the console note.
  manualPath: '/manual/',
  howItWorks: 'How it works',
  supportOnKofi: 'Support me on Ko-fi',
  // What a screen reader hears after a link to a file of the site (a paper, from an action): on an Arabic page it is
  // in English, and says so. The long reads have their Arabic pages (2026-12-08) and say only newTab.
  readNote: 'opens in a new tab',
  // The same page in the other language, at the end of the footer's hint (Program.astro).
  otherLang: { lang: 'ar', label: 'العربية' },
  // Long reads outside the dial (src/layouts/ReadLayout.astro).
  readBack: 'Back to the dial',
  readContact: 'Contact',
  readDraft: 'Draft',
  skipToContent: 'Skip to content',
  // Printed in the browser's console for whoever opens the developer tools (src/scripts/note.ts).
  backPanel: [
    'You found the back of the radio.',
    '',
    'Everything here is built by hand: Astro, TypeScript, Canvas 2D and Web Audio, no framework.',
    'Source: https://github.com/ahmedMhamdan/portfolio',
  ],
  backPanelManual: 'How it works: {url}',
  backPanelHire: 'Hiring? Tune to {freq}: {url}',
  radio: 'Radio',
  stations: 'Stations',
  band: 'Band',
  tunedTo: 'Tuned to',
  tuningDial: 'Tuning dial',
  searching: 'SEARCHING',
  // LCD text for screen readers while the dial sits between stations.
  searchingText: 'Searching between stations',
  previousStation: 'Previous station',
  nextStation: 'Next station',
  // The LCD docked at the top of a phone screen: a press scrolls back up to the dial.
  backToDial: 'Back to the dial',
  tuning: 'TUNING',
  // Under the speaker, which is also the volume knob.
  volumeLabel: 'VOLUME',
  tuned: 'TUNED',
  afc: 'AFC',
  fm: 'FM',
  mhz: 'MHz',
  signal: 'SIGNAL',
  // Footer hint without JavaScript: the dial marks are plain links.
  hintStatic: { strong: 'Pick a station', rest: ' on the dial' },
  // Footer hint once the tuner script runs and the keyboard shortcuts work.
  hintLive: { strong: 'Turn the dial', rest: ' · 1–5 jump to a band · ← → next station' },
  // The same on a touch screen, where the dial window is dragged.
  hintTouch: { strong: 'Drag along the dial', rest: ' or tap a station' },
  // Panel between stations.
  idleKicker: 'BETWEEN STATIONS',
  idleHeading: 'Turn the dial',
  idleText: 'Or press 1 to 5 to jump to a band.',
  idleTextTouch: 'Let go near a station and it locks in.',
  placeholder: 'PLACEHOLDER',
  contactHeading: 'Reply on this frequency',
  // A link out of the site opens a new tab, so the radio and the music keep playing.
  newTab: 'opens in a new tab',
  // The line under the ways to reach Ahmed (CONTACT), and the same words on the LED wall after the goodbye
  // eyes at the end of the dial (src/scripts/wall.ts), in two parts.
  goodbye: 'Thanks for tuning in. Hope to see you again.',
  goodbyeWall: ['THANKS FOR TUNING IN', 'HOPE TO SEE YOU AGAIN'],
  // The end of the dial, past the last station (src/lib/dial.ts, END): its panel, the LCD's key cells, the
  // stage head, and what screen readers hear.
  endKicker: 'END OF THE DIAL',
  endHeading: 'Thanks for tuning in',
  endText: 'Hope to see you again.',
  // The LCD's key cells at the end of the dial (Ahmed confirmed SEE YOU, 2026-12-02).
  endKey: 'SEE YOU',
  endOfDial: 'End of the dial',
  // The first page of a visit opens with the radio switched off and this in the panel (src/scripts/main.ts,
  // Ahmed 2026-12-02): pressing it is the click browsers ask for before they play sound, so the radio and the
  // first song come on together.
  powerKicker: 'RADIO OFF',
  powerHeading: 'Turn on the radio',
  powerText: 'The music comes on with it. You can pause it any time.',
  powerButton: 'Turn on',
  // The same on the LED wall, in dots.
  powerWall: 'TURN ON',
  // Music player (shown only when src/data/tracks.ts lists a track) and the volume (the speaker, or a row
  // of LEDs in the song list on phones).
  listen: 'What I listen to',
  track: 'Track',
  play: 'Play',
  pause: 'Pause',
  previousSong: 'Previous song',
  nextSong: 'Next song',
  playlist: 'Playlist',
  // The song's position (a popover from the song's name and time).
  position: 'Song position',
  positionOf: 'of',
  dialFx: 'DIAL FX',
  volume: 'Volume',
  // Photos opened large (src/scripts/photos.ts).
  openPhoto: 'Open photo',
  closePhoto: 'Close',
  previousPhoto: 'Previous photo',
  nextPhoto: 'Next photo',
  photoOf: 'of',
} as const;

/** The English table's shape with plain strings, which every language fills. */
type Table<T> = T extends string ? string : T extends readonly (infer U)[] ? readonly Table<U>[] : { readonly [K in keyof T]: Table<T[K]> };
export type Strings = Table<typeof en>;

// Arabic: drafts until Ahmed approves them (2026-12-07). No diacritics in the words the LED wall and the LCD spell in
// dots (goodbyeWall, endKey, powerWall, siteName): a tanween or a shadda is a stray dot at that size. Western digits.
const ar: Strings = {
  siteName: 'أحمد حمدان',
  siteRole: 'أمن سيبراني · تطوير متكامل',
  siteTagline: 'خريج أمن سيبراني ومطوّر فول ستاك',
  siteDescription:
    'أحمد حمدان، خريج أمن سيبراني ومطوّر فول ستاك. ببني تطبيقات ويب بـ Laravel و React، والأمان بفكّر فيه من أول سطر.',
  cardAlt: 'شاشة راديو مضبوطة على {freq} MHz، {station}، فوق اسم أحمد حمدان وعبارة خريج أمن سيبراني ومطوّر فول ستاك.',
  readCardAlt: 'شاشة راديو تعرض {key}، فوق اسم أحمد حمدان وعبارة خريج أمن سيبراني ومطوّر فول ستاك.',
  manualPath: '/ar/manual/',
  howItWorks: 'كيف بيشتغل',
  supportOnKofi: 'ادعمني على Ko-fi',
  readNote: 'بالإنجليزي، وبيفتح بتاب جديد',
  otherLang: { lang: 'en', label: 'English' },
  readBack: 'ارجع للقرص',
  readContact: 'احكي معي',
  readDraft: 'مسودة',
  skipToContent: 'روح للمحتوى',
  backPanel: [
    'لقيت ظهر الراديو.',
    '',
    'كل إشي هون مبني بإيدي: Astro و TypeScript و Canvas 2D و Web Audio، من غير ولا framework.',
    'الكود: https://github.com/ahmedMhamdan/portfolio',
  ],
  backPanelManual: 'كيف بيشتغل: {url}',
  backPanelHire: 'بدك مطوّر؟ حط الراديو على {freq}: {url}',
  radio: 'الراديو',
  stations: 'المحطات',
  band: 'القسم',
  tunedTo: 'مضبوط على',
  tuningDial: 'قرص الموجة',
  searching: 'بدوّر',
  searchingText: 'بيدوّر بين المحطات',
  previousStation: 'المحطة اللي قبل',
  nextStation: 'المحطة اللي بعد',
  backToDial: 'ارجع للقرص',
  tuning: 'الموجة',
  volumeLabel: 'الصوت',
  tuned: 'TUNED',
  afc: 'AFC',
  fm: 'FM',
  mhz: 'MHz',
  signal: 'الإشارة',
  hintStatic: { strong: 'اختار محطة', rest: ' من القرص' },
  hintLive: { strong: 'لفّ القرص', rest: ' · 1–5 بتنقلك بين الأقسام · ← → بين المحطات' },
  hintTouch: { strong: 'اسحب عالقرص', rest: ' أو اكبس على محطة' },
  idleKicker: 'بين المحطات',
  idleHeading: 'لفّ القرص',
  idleText: 'أو اكبس من 1 لـ 5 عشان تنقل بين الأقسام.',
  idleTextTouch: 'اتركه جنب محطة وبيثبت عليها لحاله.',
  placeholder: 'لسا بشتغل عليه',
  contactHeading: 'ردّ عليّ على نفس الموجة',
  newTab: 'بيفتح بتاب جديد',
  // How Arab radio hosts sign off (Ahmed, 2026-12-08).
  goodbye: 'كنت مع أحمد حمدان. إلى اللقاء.',
  goodbyeWall: ['كنت مع أحمد حمدان', 'إلى اللقاء'],
  endKicker: 'آخر القرص',
  endHeading: 'كنت مع أحمد حمدان',
  endText: 'إلى اللقاء.',
  endKey: 'مع السلامة',
  endOfDial: 'آخر القرص',
  powerKicker: 'الراديو طافي',
  powerHeading: 'شغّل الراديو',
  powerText: 'الموسيقى بتشتغل معه، وبتقدر توقّفها وقت ما بدك.',
  powerButton: 'شغّل',
  powerWall: 'تشغيل',
  listen: 'شو بسمع',
  track: 'الأغنية',
  play: 'شغّل',
  pause: 'وقّف',
  previousSong: 'الأغنية اللي قبل',
  nextSong: 'الأغنية اللي بعد',
  playlist: 'الأغاني',
  position: 'وين وصلت الأغنية',
  positionOf: 'من',
  dialFx: 'DIAL FX',
  volume: 'الصوت',
  openPhoto: 'كبّر الصورة',
  closePhoto: 'سكّر',
  previousPhoto: 'الصورة اللي قبل',
  nextPhoto: 'الصورة اللي بعد',
  photoOf: 'من',
};

export const UI: Record<Lang, Strings> = { en, ar };
export const strings = (lang: Lang): Strings => UI[lang];

/** English: for what exists only in English. */
export const ui: Strings = en;
