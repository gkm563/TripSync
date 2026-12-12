import appMeta from './appMeta.json';

export const SITE_ORIGIN = 'https://gkm563.github.io';
export const SITE_BASE = '/TripSync';
export const SITE_URL = `${SITE_ORIGIN}${SITE_BASE}/`;
export const BASE = import.meta.env.BASE_URL;

export const asset = (path: string) => `${BASE}${path.replace(/^\/+/, '')}`;

export const canonicalFor = (path: string) => {
  if (!path || path === '/') return SITE_URL;
  return `${SITE_URL}${path.replace(/^\/+/, '')}`;
};

export const site = {
  name: 'TripSync',
  legalName: 'TripSync',
  tagline: 'Group trips. One shared ledger.',
  shortDescription:
    'A free group expense tracker for trips, hackathons and field teams. Everyone contributes, the team approves, and TripSync settles everything in one tap.',
  description:
    'TripSync is a free group trip expense tracker for Android and web. Track who paid for the group, approve expenses as a team, and settle in the fewest possible transfers. No ads, no subscriptions, no admin portal.',
  email: 'gkmwin563@gmail.com',
  github: 'https://github.com/gkm563/TripSync',
  githubUser: 'https://github.com/gkm563',
  linkedin: 'https://linkedin.com/in/gkm563',
  portfolio: 'https://gkm563.github.io',
  issues: 'https://github.com/gkm563/TripSync/issues',
  license: 'MIT License',
  locale: 'en_IN',
  country: 'India',
  themeColor: '#070b16',
  appCategory: 'FinanceApplication',
};

export const developer = {
  name: 'Gautam Kumar Maurya',
  shortName: 'GKM',
  role: 'Creator, developer & designer',
  email: site.email,
  photo: asset('Gautam_Kumar_Maurya.jpg'),
  bio: 'Solo full-stack developer and cyber-security intern. Designed, coded, tested and shipped TripSync from scratch.',
};

export const credits = [
  {
    name: 'Gautam Kumar Maurya',
    initials: 'GKM',
    role: 'Creator & developer',
    detail: 'Every line of the Android app and web dashboard, from the settlement engine to the UI.',
    link: site.githubUser,
  },
  {
    name: 'Praveen Singh',
    initials: 'PS',
    role: 'Logic collaborator',
    detail: 'Helped pressure-test the approval and settlement logic during long build sessions.',
    link: '',
  },
  {
    name: 'Rohit Pal',
    initials: 'RP',
    role: 'QA & field testing',
    detail: 'Ran real trips, broke the edge cases and verified settlements against actual spend.',
    link: '',
  },
  {
    name: 'Rahul',
    initials: 'R',
    role: 'QA & field testing',
    detail: 'Tested trip creation, approvals and settlements across hackathons and group travel.',
    link: '',
  },
];

export const support = {
  upiId: '8924059058@upi',
  payeeName: 'Gautam Kumar Maurya',
  upiNote: 'TripSync support',
  presets: [
    { amount: 99, label: 'Chai fund', note: 'A week of late-night chai and commits.' },
    { amount: 249, label: 'Build fuel', note: 'Testing fuel for the next release.' },
    { amount: 499, label: 'Review fund', note: 'Helps cover the Play Store launch cost.' },
    { amount: 999, label: 'Launch patron', note: 'For believing before the store listing exists.' },
  ],
  playStoreFeeUsd: 25,
};

export const APK = {
  url: asset('TripSync.apk'),
  version: appMeta.version,
  bytes: appMeta.bytes,
  mb: appMeta.mb,
  sha256: appMeta.sha256,
  updated: appMeta.updated,
  minAndroid: appMeta.minAndroid,
};

export const video = {
  // Add the YouTube video ID here when the launch film is ready.
  youtubeId: '',
  title: 'TripSync launch film',
  poster: asset('screens/06-dashboard-810.webp'),
};

export const navigation = [
  { label: 'Features', to: '/features/' },
  { label: 'How it works', to: '/#how-it-works' },
  { label: 'Screenshots', to: '/#screenshots' },
  { label: 'Developers', to: '/developers/' },
  { label: 'Support', to: '/support/' },
];

export const footerLinks = {
  product: [
    { label: 'Features', to: '/features/' },
    { label: 'Download for Android', to: '/download/' },
    { label: 'Open web app', to: '/app/' },
    { label: 'Changelog', to: '/changelog/' },
  ],
  project: [
    { label: 'The developer', to: '/developers/' },
    { label: 'Support the build', to: '/support/' },
    { label: 'GitHub repository', to: site.github, external: true },
    { label: 'Report an issue', to: site.issues, external: true },
  ],
  legal: [
    { label: 'Privacy policy', to: '/privacy/' },
    { label: 'Terms of use', to: '/terms/' },
    { label: 'Contact', to: '/contact/' },
  ],
};

export const faqs = [
  {
    q: 'Is TripSync really free?',
    a: 'Yes. There are no ads, no subscriptions and no locked features. The Android build and the web dashboard are free to use. Tips are optional and only help cover launch costs such as the Google Play developer fee.',
  },
  {
    q: 'How is this different from Splitwise?',
    a: 'Splitwise splits individual bills. TripSync tracks contributions to the group as a whole: who paid for the team, what the team approved, and what each person owes at the end. Members approve expenses by majority, and the settlement engine reduces the remaining debt to the fewest possible transfers.',
  },
  {
    q: 'Can you see my trips or expenses?',
    a: 'No. There is no admin portal and no back-office dashboard. Trips are stored in Firebase Firestore and are visible only to signed-in members of that trip. The developer does not browse user trips.',
  },
  {
    q: 'Why is the app not on the Play Store yet?',
    a: 'Google Play requires a one-time developer registration fee and a review process. The signed APK is available now as a direct install. Tips help fund the Play Store launch; nothing is paywalled.',
  },
  {
    q: 'Does it work offline?',
    a: 'Yes. The app and the web dashboard queue changes while offline and sync them when the connection returns. The web app shows a sync banner while pending changes are being reconciled.',
  },
  {
    q: 'How do I install the Android APK?',
    a: `Download the ${APK.mb} MB APK from the download page, open it, and allow installs from your browser or file manager when Android asks. It is a signed testing build of version ${APK.version}. You can check the SHA-256 fingerprint on the download page.`,
  },
  {
    q: 'What happens to my data if I delete my account?',
    a: 'Account and trip data live in Firebase. Email the developer from the contact page to request deletion of your profile and personal data. Trip records shared with other members may be retained for their ledger history.',
  },
  {
    q: 'Can I use it on a laptop?',
    a: 'Yes. The web dashboard at /app supports creating trips, adding shared expenses, approvals, analytics, exports and settlements. The Android app remains the primary, fully featured experience.',
  },
];

export const stats = [
  { value: '₹0', label: 'Subscriptions' },
  { value: '0', label: 'Admin portals' },
  { value: '3', label: 'Hackathons field-tested' },
  { value: '15', label: 'Days in a cyber-cell internship' },
];

export const journey = [
  {
    period: 'Research first',
    title: 'Four months of looking at the problem',
    body: 'Existing apps were built for splitting receipts, not for a group that pools money. Most charged a subscription for the basics. The goal became simple: a free ledger where the group is the unit.',
  },
  {
    period: 'Build',
    title: 'Six months of nights and weekends',
    body: 'The Android app, settlement engine, majority-vote approvals, audit trail, offline queue, exports and web dashboard were written from scratch.',
  },
  {
    period: 'Field test',
    title: 'A 15-day internship and three hackathons',
    body: 'TripSync was used for real group logistics during the APCSIP-2026 cyber-security internship in Amroha, across hackathons, and on personal trips.',
  },
  {
    period: 'Now',
    title: 'Free beta, open to everyone',
    body: 'The app is stable and in daily use. The only missing step is the paid Play Store listing. The web app is live now, and the Android APK is available for direct install.',
  },
];
