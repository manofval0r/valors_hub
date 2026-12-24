// Every project on the site. All visitor-facing project copy lives here.
// Plain TypeScript with no imports, so tests/exhibits.test.mjs can load it directly.

export type Device = 'phone' | 'browser' | 'terminal';

export interface Theme {
  bg: string;
  surface: string;
  text: string;
  muted: string;
  accent: string;
  /** Text placed on the accent colour. */
  onAccent: string;
  line: string;
  radius: string;
  displayFont: string;
  bodyFont: string;
  device: Device;
  /** The colour field behind the devices, on the card and at the top of the page. */
  field: { bg: string; text: string; muted: string };
}

export type ScreenGroup = 'Main flow' | 'Onboarding' | 'Settings' | 'Empty and error';

export interface Screen {
  src: string;
  width: number;
  height: number;
  label: string;
  group: ScreenGroup;
  note: string;
  mockup?: boolean;
  /** When a screen belongs in a different device from the project's own. */
  device?: Device;
}

export interface Token {
  name: string;
  value: string;
  use: string;
}

export interface Problem {
  title: string;
  problem: string;
  decision: string;
  result: string;
}

export interface Agents {
  harness: string[];
  checked: string;
  wrong?: string;
  caught?: string;
}

export interface Link {
  label: string;
  href: string;
}

/** One stop in the drawing of how a product works. */
export interface Step {
  who: string;
  does: string;
}

export type SectionId = 'part' | 'screens' | 'system' | 'problems' | 'evolution' | 'agents' | 'design';

export interface Exhibit {
  slug: string;
  title: string;
  /** Two or three words for the board. */
  kind: string;
  /** Its colours on the board, the stack and the map. */
  piece: { bg: string; text: string };
  /** The order its page tells the story in. */
  order: SectionId[];
  system: { title: string; steps: Step[] };
  line: string;
  about: string;
  role: string;
  status: string;
  platform: string;
  year: string;
  stack: string[];
  links: Link[];
  /** Shown in the browser frame's address bar. */
  address?: string;
  theme: Theme;
  /** Up to three screen names for the cards; the first one leads the page. */
  lead: string[];
  mascot?: { src: string; width: number; height: number; alt: string };
  /** Characters who appear in its opening scene. */
  cast?: { src: string; width: number; height: number; alt: string }[];
  screens: Screen[];
  screensNote?: string;
  mockupReason?: string;
  tokens: Token[];
  type: { display: string; displaySample: string; body: string; bodySample: string };
  systemNote: string;
  part: { title: string; intro: string };
  problems: Problem[];
  agents?: Agents;
  evolution?: { note: string; steps: { src: string; width: number; height: number; label: string }[] };
}

export interface ArchiveItem {
  slug: string;
  title: string;
  line: string;
  about: string[];
  role: string;
  year: string;
  kind: 'client' | 'product' | 'tooling' | 'study';
  stack: string[];
  links: Link[];
  image?: { src: string; width: number; height: number; alt: string };
  flow?: { caption: string; steps: string[] };
  /** Why there is no picture, or anything else the visitor should know. */
  note?: string;
}

type Shot = [file: string, label: string, note: string];

const shots = (
  slug: string,
  size: [number, number],
  group: ScreenGroup,
  list: Shot[],
  extra: Partial<Screen> = {},
): Screen[] =>
  list.map(([file, label, note]) => ({
    src: `/exhibits/${slug}/${file}.webp`,
    width: size[0],
    height: size[1],
    label,
    note,
    group,
    ...extra,
  }));

const COIT: [number, number] = [732, 1640];
const JADA: [number, number] = [780, 1688];
const ANNIE: [number, number] = [1600, 1000];
const KOJI: [number, number] = [390, 872];
const SUPPLAI: [number, number] = [780, 1751];
const ONTRACK: [number, number] = [704, 1452];
const WAYWARRD: [number, number] = [780, 1688];

export const flagships: Exhibit[] = [
  {
    slug: 'coit',
    title: 'Coit',
    kind: 'Booking and payments',
    piece: { bg: '#0F1D24', text: '#FFFFFF' },
    order: ['part', 'screens', 'system', 'problems', 'design', 'agents'],
    system: {
      title: 'Where the money goes',
      steps: [
        { who: 'Client’s phone', does: 'Pays once for the service, tip and booking fee' },
        { who: 'Server function', does: 'Works out every share in whole cents' },
        { who: 'Stripe Connect', does: 'Takes the charge on the professional’s behalf' },
        { who: 'Postgres ledger', does: 'Records who is owed what' },
        { who: 'Bank account', does: 'Receives the payout, daily, weekly or on request' },
      ],
    },
    line: 'Booking and payments for barbers, nail techs and trainers.',
    about:
      'Clients find a professional, pick a time and pay in the app. Professionals run their day from an agenda and get paid out to their bank. Staff manage the marketplace from a web admin.',
    role: 'Main engineer, for the company that owns it',
    status: 'In staging, with Stripe in test mode',
    platform: 'Mobile app, web admin and public booking page',
    year: '2026',
    stack: ['Expo', 'React Native', 'Next.js', 'Supabase', 'Postgres', 'Stripe Connect'],
    links: [],
    theme: {
      bg: '#05080C',
      surface: '#0D1117',
      text: '#FFFFFF',
      muted: '#8B949E',
      accent: '#00C68C',
      onAccent: '#04140E',
      line: 'rgba(255, 255, 255, 0.12)',
      radius: '16px',
      displayFont: 'var(--f-sora), sans-serif',
      bodyFont: 'var(--f-inter), sans-serif',
      device: 'phone',
      field: { bg: '#05080C', text: '#FFFFFF', muted: '#A3ACB6' },
    },
    mockupReason:
      'A company owns Coit, so the real screens stay private. These are design mockups with made-up people and amounts.',
    lead: ['wallet', 'booking', 'agenda'],
    screens: [
      ...shots('coit', COIT, 'Main flow', [
        ['booking', 'Book a time', 'Slots that are already taken stay visible but crossed out.'],
        ['agenda', 'Agenda', 'The professional’s day, with open gaps shown between bookings.'],
        ['services', 'Services', 'Professionals set their own prices and durations.'],
        ['wallet', 'Wallet', 'What can be cashed out now, kept apart from what is still pending.'],
        ['transactions', 'Transactions', 'Each row shows the service price and the card fee taken from it.'],
        ['payouts', 'Payouts', 'Daily, weekly or manual, to the connected bank account.'],
        ['cancel', 'Cancel a booking', 'The refund is worked out before the client confirms.'],
      ], { mockup: true }),
      ...shots('coit', COIT, 'Onboarding', [
        ['onboarding', 'What you keep', 'New professionals see the fee sums before they sign up.'],
      ], { mockup: true }),
      ...shots('coit', COIT, 'Settings', [
        ['settings', 'Profile and settings', 'Business, money and account options in one list.'],
        ['payment-methods', 'Payment methods', 'Stripe stores the cards. Coit never holds them.'],
        ['referrals', 'Referrals', 'A code to share, and what each invite has earned.'],
      ], { mockup: true }),
      ...shots('coit', COIT, 'Empty and error', [
        ['agenda-empty', 'Empty agenda', 'A clear day suggests the next useful step.'],
      ], { mockup: true }),
    ],
    tokens: [
      { name: 'Coit green', value: '#00C68C', use: 'Actions and money in' },
      { name: 'Obsidian', value: '#05080C', use: 'Background' },
      { name: 'Surface', value: '#0D1117', use: 'Cards' },
      { name: 'Navy', value: '#131C23', use: 'Brand' },
      { name: 'Amber', value: '#F59E0B', use: 'Pending' },
      { name: 'Coral', value: '#FF6B6B', use: 'Cancelled' },
    ],
    type: {
      display: 'Sora',
      displaySample: 'Your day is clear',
      body: 'Inter',
      bodySample: 'Skin fade, 45 min. Thu, Jul 23 at 1:00 PM.',
    },
    systemNote: 'Green marks actions and money coming in. Amber and coral are kept for status.',
    part: {
      title: 'Follow one payment',
      intro: 'Move the price and see who gets what. The fee figures are examples.',
    },
    problems: [
      {
        title: 'One charge, three owners',
        problem: 'A single card payment covers the professional’s work, the platform’s booking fee and Stripe’s processing fee.',
        decision: 'The sums run in Postgres and server functions, in whole cents. The phone only displays them.',
        result: 'A database check can take any booking and list what each side should have received next to what they did receive.',
      },
      {
        title: 'A database that drifts from its code',
        problem: 'Someone can change a live database by hand, and the repository won’t know.',
        decision: 'One release command compares the live schema with the repository, then runs the money checks.',
        result: 'If either part fails, the command stops with an error and names the check.',
      },
      {
        title: 'Updates that undid themselves',
        problem: 'Over-the-air updates installed, then the app went back to the old version.',
        decision: 'I searched the published bundle and found its public settings were missing, so it crashed on launch and rolled back.',
        result: 'Updates now publish with those settings, and the release checklist looks for them inside the bundle.',
      },
    ],
    agents: {
      harness: ['Claude Code'],
      checked:
        'Every pull request runs type checks, linting, a secret scan and the test suite. The tests cover money, cancellations and referrals.',
    },
  },
  {
    slug: 'jadaraya',
    title: 'Jadaraya',
    kind: 'Language learning',
    piece: { bg: '#20FC8F', text: '#0E2A1B' },
    order: ['screens', 'part', 'problems', 'system', 'design', 'agents'],
    system: {
      title: 'One lesson, two apps',
      steps: [
        { who: 'Lesson files', does: 'Hold the words, tones and questions once' },
        { who: 'Shared rules', does: 'Mark answers and plan the next review' },
        { who: 'Web and phone', does: 'Draw the same lesson and the same goat' },
        { who: 'Queue on the device', does: 'Keeps finished lessons until there’s a connection' },
        { who: 'Account', does: 'Saves each lesson once, in order' },
      ],
    },
    line: 'Learn to speak Hausa and Yoruba with a goat called Jada.',
    about:
      'Five-minute lessons built from everyday Nigerian conversations. Hausa came first, Yoruba followed, and Igbo has a waitlist. It teaches the letters and tones an English keyboard leaves out.',
    role: 'My own product. I designed and built it',
    status: 'Before release',
    platform: 'Web app and mobile app',
    year: '2026',
    stack: ['TypeScript', 'Next.js', 'Expo', 'Firebase', 'Python'],
    links: [],
    theme: {
      bg: '#2D2D2A',
      surface: '#353831',
      text: '#F2F6F1',
      muted: '#BFCBC3',
      accent: '#20FC8F',
      onAccent: '#0E2A1B',
      line: '#4A564F',
      radius: '16px',
      displayFont: 'var(--f-nunito), sans-serif',
      bodyFont: 'var(--f-nunito), sans-serif',
      device: 'phone',
      field: { bg: '#20FC8F', text: '#0E2A1B', muted: '#17402F' },
    },
    screensNote: 'Captured from the web app at phone size, with sample progress.',
    lead: ['path', 'lesson'],
    mascot: { src: '/exhibits/jadaraya/jada.webp', width: 900, height: 538, alt: 'Jada, the goat who teaches the lessons' },
    screens: [
      ...shots('jadaraya', JADA, 'Main flow', [
        ['path', 'The Path', 'Lessons sit along a laterite road. Jada stands at your next stop.'],
        ['lesson', 'A lesson', 'One question at a time, with Jada asking.'],
        ['answer', 'A wrong answer', 'It shows the right word, explains it and brings it back later.'],
        ['sounds', 'Sound lab', 'Hooked letters and long vowels, each with a word that needs it.'],
        ['path-yoruba', 'Yoruba', 'The same app with a second course and its own track colour.'],
        ['me', 'Me', 'Rank, daily goal and words practised.'],
      ]),
      ...shots('jadaraya', JADA, 'Onboarding', [
        ['welcome', 'Welcome', 'Jada says hello before asking for anything.'],
        ['onboarding', 'Choose a language', 'Igbo is marked as coming soon.'],
      ]),
      ...shots('jadaraya', JADA, 'Settings', [
        ['settings', 'Settings', 'Theme, sound and Wi-Fi-only downloads.'],
        ['path-light', 'Light theme', 'The same tokens with a second set of values.'],
      ]),
      ...shots('jadaraya', JADA, 'Empty and error', [
        ['not-found', 'Page not found', '“This road goes nowhere.” Progress is safe, and it says so.'],
      ]),
    ],
    tokens: [
      { name: 'Spring', value: '#20FC8F', use: 'Actions, Hausa' },
      { name: 'Graphite', value: '#2D2D2A', use: 'Background' },
      { name: 'Sun', value: '#FFC83D', use: 'Goals and rewards' },
      { name: 'Coral', value: '#FF5A5F', use: 'Corrections' },
      { name: 'Sky', value: '#4CC2FF', use: 'Yoruba' },
      { name: 'Violet', value: '#9B7BFF', use: 'Companion' },
    ],
    type: {
      display: 'Nunito Black',
      displaySample: 'Sannu! I’m Jada.',
      body: 'Nunito',
      bodySample: 'ɓ ɗ ƙ ƴ ẹ ọ ṣ. The font has to carry every letter the lessons teach.',
    },
    systemNote:
      'One token file feeds both apps. Buttons have a solid lower edge that disappears as you press them.',
    part: {
      title: 'The forgetting curve',
      intro: 'This is the scheduling maths from the app, for one word you have never practised.',
    },
    problems: [
      {
        title: 'Two apps, one set of rules',
        problem: 'The web and phone apps could easily end up marking the same answer differently.',
        decision: 'Lessons, scoring, scheduling and even Jada’s drawing live in one shared TypeScript package with no screen code in it.',
        result: 'Both apps draw the same goat and mark the same way, and the rules are tested without a phone or browser.',
      },
      {
        title: 'Letters most keyboards lack',
        problem: 'Few learners can type ɓ or ƙ, but in some words the plain letter means something else.',
        decision: 'Typed answers are compared with the marks removed. Words where the mark changes the meaning stay strict.',
        result: 'Learners can answer on an ordinary keyboard and still see the correct spelling each time.',
      },
      {
        title: 'Finishing a lesson offline',
        problem: 'A lesson finished without a connection has to reach the account later, once and in order.',
        decision: 'Finished lessons wait in a queue on the device. Connection failures are retried and refused items are set aside.',
        result: 'Progress survives a bad connection, and one rejected lesson can’t block the rest.',
      },
    ],
    agents: {
      harness: ['Claude Code', 'Antigravity'],
      checked:
        'Agents work on a branch and open a pull request that says what was tested and what wasn’t. They can’t merge until I approve that specific pull request.',
      wrong:
        'An offer that should follow a lesson never appeared. It checked your progress one step before the lesson was saved, so it always saw old numbers.',
      caught: 'It was found before the feature was merged, and the fix went into the same pull request.',
    },
  },
  {
    slug: 'annie',
    title: 'Annie',
    kind: 'Personal agent',
    piece: { bg: '#D6DCE2', text: '#0D0E11' },
    order: ['part', 'system', 'screens', 'problems', 'agents', 'design'],
    system: {
      title: 'What a message goes through',
      steps: [
        { who: 'Message', does: 'Arrives from the web or Telegram' },
        { who: 'Filter', does: 'Removes hidden text and planted instructions' },
        { who: 'Model', does: 'Works out what you want' },
        { who: 'Policy check', does: 'Decides what is allowed and what needs your approval' },
        { who: 'Server', does: 'Attaches the key and does the job' },
        { who: 'Log', does: 'Fingerprints each step against the one before' },
      ],
    },
    line: 'A personal agent for life admin, with its limits written in code.',
    about:
      'Ask Annie to remember a deadline and it schedules it, then checks the weather and your route half an hour before you need to leave. It treats everything it reads as untrusted, so an email can’t give it orders.',
    role: 'My own project, built for the Agentware 2026 hackathon',
    status: 'Live on the web and Telegram',
    platform: 'Web app and chat channels',
    year: '2026',
    stack: ['TypeScript', 'React 19', 'Hono', 'Cloudflare Workers', 'D1'],
    links: [
      { label: 'Open Annie', href: 'https://anny-bre.pages.dev' },
      { label: 'Source code', href: 'https://github.com/manofval0r/annie' },
    ],
    address: 'anny-bre.pages.dev',
    theme: {
      bg: '#0D0E11',
      surface: '#1A1C20',
      text: '#F4F6F8',
      muted: '#A8B0B8',
      accent: '#F4F6F8',
      onAccent: '#0D0E11',
      line: 'rgba(168, 176, 184, 0.2)',
      radius: '20px',
      displayFont: 'var(--f-nunito), sans-serif',
      bodyFont: 'var(--f-nunito), sans-serif',
      device: 'browser',
      field: { bg: '#D6DCE2', text: '#0D0E11', muted: '#394150' },
    },
    screensNote: 'Captured from a local copy with an empty test account. A WhatsApp adapter is built but not connected.',
    lead: ['guard', 'phone-guard'],
    screens: [
      ...shots('annie', ANNIE, 'Main flow', [
        ['guard', 'A blocked message', 'The second message tries to take over. Annie drops it and says why.'],
        ['autopilot', 'Autopilot', 'Reminders, watchers and approvals that run without you.'],
        ['monitor', 'Activity and safety', 'Every step is logged, and each run can be checked for tampering.'],
      ]),
      ...shots('annie', JADA, 'Main flow', [
        ['phone-guard', 'On a phone', 'The same conversation at phone width.'],
      ], { device: 'phone' }),
      ...shots('annie', ANNIE, 'Settings', [
        ['settings', 'Keys and home', 'Location, tokens and remote tool servers.'],
        ['integrations', 'Integrations', 'Services stay off until you connect them.'],
      ]),
      ...shots('annie', ANNIE, 'Empty and error', [
        ['home', 'First visit', 'Four things to try instead of a blank box.'],
        ['devices', 'No devices yet', 'Pairing uses a code that works once.'],
      ]),
    ],
    tokens: [
      { name: 'Ink', value: '#0D0E11', use: 'Background' },
      { name: 'Panel', value: '#1A1C20', use: 'Cards' },
      { name: 'Paper', value: '#F4F6F8', use: 'Actions and text' },
      { name: 'Silver', value: '#D6DCE2', use: 'Emphasis' },
      { name: 'Steel', value: '#A8B0B8', use: 'Secondary text' },
    ],
    type: {
      display: 'Nunito Black',
      displaySample: 'What should I handle?',
      body: 'Nunito',
      bodySample: 'Remind me to submit the lab report Friday 4pm.',
    },
    systemNote: 'Almost no colour. The pixel cat is the one playful thing on the page.',
    part: {
      title: 'Try to trick it',
      intro:
        'This runs Annie’s own filter patterns in your browser, and nothing you type is sent anywhere. Send a message, then change the log and watch the chain break.',
    },
    problems: [
      {
        title: 'Messages that give orders',
        problem: 'An agent that reads your email will sooner or later read one written to control it.',
        decision: 'Outside text is stripped of hidden content, and lines that look like instructions are removed before a model sees them.',
        result: 'All 30 cases in the attack test pack pass, including the 20 official hackathon files.',
      },
      {
        title: 'A model shouldn’t hold the keys',
        problem: 'A model that can see an access token can be talked into leaking it.',
        decision: 'Tokens are encrypted, and server code attaches them after a policy check. The model never sees them.',
        result: 'An action that can’t be undone needs a one-time approval tied to that exact action.',
      },
      {
        title: 'Proving what happened',
        problem: 'A log is weak evidence if someone can edit it afterwards.',
        decision: 'Each log entry includes a fingerprint of the entry before it.',
        result: 'Change one entry and every later one stops matching. A replay command checks the whole run.',
      },
    ],
    agents: {
      harness: ['Claude Code'],
      checked: 'Every pull request was reviewed before merging. The project has 166 automated tests alongside the attack pack.',
      wrong:
        'If the filter removed a whole hostile message, one line of code fell back to the original text and passed it on.',
      caught: 'Review caught it before the merge. Annie now stops, tells you the message was blocked and logs it.',
    },
  },
  {
    slug: 'waywarrd',
    title: 'Waywarrd',
    kind: 'Party game',
    piece: { bg: '#EFE3CE', text: '#22303E' },
    order: ['part', 'screens', 'problems', 'system', 'design'],
    system: {
      title: 'One turn at the table',
      steps: [
        { who: 'Prompt', does: 'Everyone at the table sees the same one' },
        { who: 'Your answer', does: 'Has to land before the brass hand comes round' },
        { who: 'Server', does: 'Keeps the time and checks spelling and repeats' },
        { who: 'Rarity', does: 'Decides what the answer is worth' },
        { who: 'Two winners', does: 'The last player standing, and the rarest answers' },
      ],
    },
    line: 'A word and trivia game where the rarer answer wins.',
    about:
      'Two to ten people share a table and a clock. Name something that fits the prompt before the brass hand comes round. Each match has two winners: the last player standing, and whoever gave the rarest answers.',
    role: 'My own game. I designed and built it',
    status: 'Playable in the browser',
    platform: 'Mobile app and web app from one codebase',
    year: '2026',
    stack: ['Expo', 'React Native', 'TypeScript', 'Cloudflare Workers', 'Durable Objects', 'D1'],
    links: [
      { label: 'Play Waywarrd', href: 'https://waywarrd.pages.dev' },
      { label: 'Source code', href: 'https://github.com/manofval0r/DRAWR' },
    ],
    address: 'waywarrd.pages.dev',
    theme: {
      bg: '#F6EFE1',
      surface: '#FFFAF0',
      text: '#22303E',
      muted: '#5E584A',
      accent: '#0D172C',
      onAccent: '#F6EFE1',
      line: '#C2B093',
      radius: '14px',
      displayFont: 'var(--f-cormorant), serif',
      bodyFont: 'var(--f-jost), sans-serif',
      device: 'phone',
      field: { bg: '#EFE3CE', text: '#22303E', muted: '#5A5140' },
    },
    screensNote: 'Captured from the live game with a guest player.',
    lead: ['play', 'solo'],
    cast: [
      { src: '/exhibits/waywarrd/valor.webp', width: 293, height: 350, alt: 'Valor, the owl scholar' },
      { src: '/exhibits/waywarrd/loki.webp', width: 271, height: 351, alt: 'Loki, the clockwork trickster' },
    ],
    screens: [
      ...shots('waywarrd', WAYWARRD, 'Main flow', [
        ['play', 'Your turn', 'The brass hand is moving, and the prompt sits above the table.'],
        ['solo', 'The table', 'A solo match against Valor, before the clock starts. The desk is a mix of the chosen categories.'],
        ['categories', 'Choose your desks', 'Fourteen categories, and you can mix several in one match.'],
        ['progress', 'Progress', 'Ranks you climb and milestones to collect.'],
      ]),
      ...shots('waywarrd', ANNIE, 'Main flow', [
        ['web-home', 'Home on the web', 'Both solo rivals, the daily challenge and the category desks.'],
        ['web-play', 'The table on the web', 'The same match with room for table talk beside it.'],
      ], { device: 'browser' }),
    ],
    tokens: [
      { name: 'Parchment', value: '#F6EFE1', use: 'Boards and cards' },
      { name: 'Midnight', value: '#0D172C', use: 'The table after dark' },
      { name: 'Brass', value: '#D5A342', use: 'The clock' },
      { name: 'Clover', value: '#358A4A', use: 'Lives and yes' },
      { name: 'Phantom', value: '#B97510', use: 'Very rare answers' },
      { name: 'Drawn Once', value: '#C53A27', use: 'The rarest answers' },
    ],
    type: {
      display: 'Cormorant Garamond',
      displaySample: 'Beat the clock.',
      body: 'Jost',
      bodySample: 'Countries ending with the letter A.',
    },
    systemNote: 'An old study at night. Brass belongs to the clock, and each level of rarity has a colour of its own.',
    part: {
      title: 'Find a rarer answer',
      intro: 'A real prompt from the game, with its own rarity scores and clock. Name countries that end with the letter A.',
    },
    problems: [
      {
        title: 'Kind to typos, strict on facts',
        problem: 'People type fast and misspell. A loose match would also accept Niger for Nigeria.',
        decision: 'The matcher forgives spelling and sound-alikes, but keeps a list of names and sequel numbers it must never mix up.',
        result: '“Jamiaca” should count. Iceland never passes for Ireland, or Shrek for Shrek 2.',
      },
      {
        title: 'One clock for ten phones',
        problem: 'Every phone has its own clock and its own connection, so none of them can decide who ran out of time.',
        decision: 'The server starts and ends each turn. The brass hand on screen only follows it.',
        result: 'After the hand stops there is a short grace period, so an answer sent at the last moment still has a chance to land.',
      },
      {
        title: 'Good answers nobody listed',
        problem: 'No list holds every right answer, and rejecting a clever one ruins the game.',
        decision: 'An unknown answer goes from the list to saved answers, then to a quick fact check with a time limit.',
        result: 'Known answers are judged at once. Only new ones take the longer route.',
      },
    ],
  },
  {
    slug: 'koji',
    title: 'Koji',
    kind: 'Student planner',
    piece: { bg: '#D7D3F9', text: '#0E0E10' },
    order: ['screens', 'part', 'system', 'problems', 'design'],
    system: {
      title: 'From a message to a plan',
      steps: [
        { who: 'Chat', does: 'You say what is going on' },
        { who: 'Model', does: 'Replies with a structured proposal' },
        { who: 'Preview', does: 'Waits for you to apply or discard it' },
        { who: 'Timeline', does: 'Changes only after you agree' },
        { who: 'Daily brief', does: 'Suggests one next step' },
      ],
    },
    line: 'A calm chief of staff for students who also code, freelance and job hunt.',
    about:
      'Tell Koji what is going on and it turns the conversation into a plan. It keeps deadlines, courses and applications in one place and suggests one next step. It asks before it changes your schedule.',
    role: 'My own product. I designed and built it',
    status: 'Preview builds',
    platform: 'Mobile app with a web companion',
    year: '2026',
    stack: ['Expo', 'React Native', 'Express', 'Supabase', 'Next.js'],
    links: [],
    theme: {
      bg: '#F6F7FB',
      surface: '#FFFFFF',
      text: '#0E0E10',
      muted: '#62626B',
      accent: '#5A45F0',
      onAccent: '#FFFFFF',
      line: '#DDE0E8',
      radius: '12px',
      displayFont: 'var(--f-raleway), sans-serif',
      bodyFont: 'var(--f-raleway), sans-serif',
      device: 'phone',
      field: { bg: '#D7D3F9', text: '#0E0E10', muted: '#43434D' },
    },
    screensNote: 'Captured from the app with a test account called Audit.',
    lead: ['brief', 'chat'],
    screens: [
      ...shots('koji', KOJI, 'Main flow', [
        ['brief', 'Daily brief', 'What today looks like, and one suggested next step.'],
        ['chat', 'Chat', 'The way in to everything else.'],
        ['deadline', 'A deadline', 'One date and a countdown.'],
        ['progress', 'Progress', 'Current average next to the one you are aiming for.'],
        ['course', 'A course', 'The estimate says how much of the grade it is based on.'],
        ['assessment', 'Add a score', 'A sheet over the course, so you keep your place.'],
        ['focus', 'Focus timer', 'Four lengths and one button.'],
      ]),
      ...shots('koji', KOJI, 'Settings', [
        ['settings', 'Settings', 'Gmail, imports and your own chat commands.'],
        ['account', 'Appearance and account', 'Light, dark or follow the phone.'],
        ['profile', 'Profile', 'The context Koji uses for advice.'],
      ]),
      ...shots('koji', KOJI, 'Empty and error', [
        ['empty', 'Empty timeline', 'One line and one button.'],
        ['error', 'Connection problem', 'The page still works around the part that failed.'],
      ]),
    ],
    tokens: [
      { name: 'Indigo', value: '#5A45F0', use: 'Actions and Koji’s voice' },
      { name: 'Paper', value: '#F6F7FB', use: 'Light background' },
      { name: 'Night', value: '#101014', use: 'Dark background' },
      { name: 'Critical', value: '#FF4D4D', use: 'Overdue' },
      { name: 'Warning', value: '#FFB020', use: 'Due soon' },
      { name: 'On track', value: '#2ED573', use: 'Fine' },
    ],
    type: {
      display: 'Raleway',
      displaySample: 'Good afternoon.',
      body: 'JetBrains Mono',
      bodySample: '3d 02h 21m',
    },
    systemNote: 'Raleway for words, JetBrains Mono for times and numbers. A short indigo dash marks where a thought starts.',
    part: {
      title: 'Ask first, then write',
      intro: 'A message goes in, and Koji proposes a change. The timeline stays as it is until you say yes.',
    },
    problems: [
      {
        title: 'An assistant that changes your calendar',
        problem: 'Language models misread dates, and a wrong deadline is worse than a missing one.',
        decision: 'The model replies with a structured proposal. The app shows it as a preview with apply and discard.',
        result: 'If Koji misreads you, discarding the preview leaves the timeline untouched.',
      },
      {
        title: 'Screens asking for the same thing',
        problem: 'Several screens loaded the same data at once and ran into the server’s rate limit.',
        decision: 'Requests share a short cache, identical ones join together, and the app waits as long as the server asks.',
        result: 'Moving between screens reuses recent answers and makes fewer calls.',
      },
      {
        title: 'Colours that wander',
        problem: 'Over many screens, near-copies of the brand colours crept into the code.',
        decision: 'A script fails the build when it finds a colour written by hand where a design token should be.',
        result: 'One theme file changes the whole app, and new strays are caught automatically.',
      },
    ],
  },
  {
    slug: 'supplai',
    title: 'Supplai',
    kind: 'Medicine sharing',
    piece: { bg: '#1558C9', text: '#FFFFFF' },
    order: ['system', 'part', 'screens', 'evolution', 'problems', 'design'],
    system: {
      title: 'One request, end to end',
      steps: [
        { who: 'Clinic running short', does: 'Asks by app or text message' },
        { who: 'Matcher', does: 'Skips any clinic that would fall below its minimum' },
        { who: 'Lending clinic', does: 'Has ten minutes to confirm' },
        { who: 'Rider', does: 'Carries the sealed box over' },
        { who: 'Receiving clinic', does: 'Gives a four-digit code to close the transfer' },
      ],
    },
    line: 'Helps clinics share essential medicines before anyone runs out.',
    about:
      'A Nigerian health centre that is short on supplies asks for stock, by app or text message. Supplai finds a nearby clinic with enough to spare, and a rider carries it over. Every handover is recorded.',
    role: 'Team lead, working with one other developer',
    status: 'Prototype. Every clinic, person and stock figure is fictional',
    platform: 'Mobile app, web console and text messages',
    year: '2026',
    stack: ['Expo', 'Next.js', 'Fastify', 'Supabase', 'TypeScript'],
    links: [{ label: 'Source code', href: 'https://github.com/manofval0r/Supplai' }],
    address: 'Supplai web console',
    theme: {
      bg: '#FFFFFF',
      surface: '#F2F4F8',
      text: '#030407',
      muted: '#5A6477',
      accent: '#1558C9',
      onAccent: '#FFFFFF',
      line: '#DCE1EA',
      radius: '18px',
      displayFont: 'var(--f-inter), sans-serif',
      bodyFont: 'var(--f-inter), sans-serif',
      device: 'phone',
      field: { bg: '#1558C9', text: '#FFFFFF', muted: '#DCE8FF' },
    },
    screensNote: 'Captured from the running prototype with demo data.',
    lead: ['web-desk', 'home'],
    screens: [
      ...shots('supplai', SUPPLAI, 'Main flow', [
        ['home', 'Home', 'Ask, offer or follow a delivery.'],
        ['request', 'Request stock', 'Shows what the other clinic would have left.'],
        ['release', 'Release surplus', 'Batch, expiry and the number on the tamper seal.'],
        ['activity', 'Activity', 'The courier on the way, then everything already delivered.'],
      ]),
      ...shots('supplai', ANNIE, 'Main flow', [
        ['web-desk', 'Supervisor desk', 'Local government staff see the queue and the safety rule together.'],
        ['web-home', 'Web console', 'The same tasks laid out for a clinic computer.'],
      ], { device: 'browser' }),
      ...shots('supplai', SUPPLAI, 'Settings', [
        ['settings', 'Settings', 'Alerts, vibration, reduced motion and app updates.'],
        ['account', 'Account', 'The clinic’s details, support and safety rules.'],
        ['developer', 'Developer menu', 'Simulates deliveries, so a demo doesn’t need a rider.'],
      ]),
    ],
    tokens: [
      { name: 'Cobalt', value: '#1558C9', use: 'Actions' },
      { name: 'Lime', value: '#D4FF24', use: 'Live deliveries' },
      { name: 'Midnight', value: '#030407', use: 'Text and delivery cards' },
      { name: 'Tile', value: '#F2F4F8', use: 'Cards' },
      { name: 'Red', value: '#E5484D', use: 'Refusals' },
    ],
    type: {
      display: 'Inter Bold',
      displaySample: 'Medicine, moved in minutes.',
      body: 'Inter',
      bodySample: 'Demo PHC B has 80. 60 left after.',
    },
    systemNote: 'Lime is saved for something moving right now. The icons and line drawings were made for this app.',
    part: {
      title: 'The safety floor',
      intro: 'The lending clinic has 80 sachets and must keep at least 20. Ask for some.',
    },
    problems: [
      {
        title: 'Fixing one shortage by causing another',
        problem: 'The nearest clinic with stock might need it next week.',
        decision: 'Each clinic has a minimum for every medicine. The matcher ignores any clinic that would drop below it.',
        result: 'If no clinic can spare the amount, the answer is no.',
      },
      {
        title: 'Agreement over text message',
        problem: 'A clinic may reply late, twice or from the wrong phone.',
        decision: 'An offer lasts ten minutes and only the lending clinic’s number can answer it. The first answer closes it.',
        result: 'Late and repeated replies get their own response and change nothing.',
      },
      {
        title: 'Proof that it arrived',
        problem: 'A rider pressing “delivered” isn’t evidence.',
        decision: 'The receiving clinic holds a four-digit code. The server stores only a keyed fingerprint of it.',
        result: 'The transfer closes when the code matches, and the handover goes into the ledger.',
      },
    ],
    evolution: {
      note: 'Four stages of the same app. The early versions worked but read like forms.',
      steps: [
        { src: '/exhibits/supplai/v1.webp', width: 780, height: 1751, label: 'First working screens' },
        { src: '/exhibits/supplai/v2.webp', width: 780, height: 1751, label: 'Everything on one page' },
        { src: '/exhibits/supplai/v3.webp', width: 780, height: 1751, label: 'One task at a time' },
        { src: '/exhibits/supplai/home.webp', width: 780, height: 1751, label: 'Now' },
      ],
    },
  },
  {
    slug: 'ontrack',
    title: 'OnTrack',
    kind: 'Goal tracking',
    piece: { bg: '#00C4B3', text: '#071E2D' },
    order: ['part', 'screens', 'problems', 'agents', 'system', 'design'],
    system: {
      title: 'From speech to a score',
      steps: [
        { who: 'Voice or chat', does: 'You say the goal in your own words' },
        { who: 'Language model', does: 'Turns it into a number and a deadline' },
        { who: 'Tracker', does: 'Collects what you report back' },
        { who: 'Plain Python', does: 'Works out the score from the logs' },
        { who: 'Verdict', does: 'Gets its wording from the model, never its number' },
      ],
    },
    line: 'Say your goal out loud and get a tracker for it.',
    about:
      '“I want to run three mornings a week” becomes a counter with a deadline. You report back by voice or chat, and at the end it gives you a score based on what you logged.',
    role: 'Mobile lead on a team build. I made the Android app and part of the web',
    status: 'Web app live, Android preview build',
    platform: 'Mobile app and web app',
    year: '2026',
    stack: ['Expo', 'React Native', 'React', 'Django', 'Supabase'],
    links: [
      { label: 'Open OnTrack', href: 'https://ontrack-six-bice.vercel.app' },
      { label: 'Source code', href: 'https://github.com/manofval0r/ontrack' },
    ],
    address: 'ontrack-six-bice.vercel.app',
    theme: {
      bg: '#F8FAFB',
      surface: '#FFFFFF',
      text: '#071E2D',
      muted: '#52636E',
      accent: '#00C4B3',
      onAccent: '#071E2D',
      line: '#071E2D',
      radius: '20px',
      displayFont: 'var(--f-fraunces), serif',
      bodyFont: 'var(--f-dmsans), sans-serif',
      device: 'phone',
      field: { bg: '#00C4B3', text: '#071E2D', muted: '#0A3140' },
    },
    mockupReason:
      'The phone screens come from the design file I kept in step with the app, because I don’t have clean device captures yet. The web pages are real.',
    lead: ['home', 'chat', 'dictation'],
    screens: [
      ...shots('ontrack', ONTRACK, 'Main flow', [
        ['chat', 'Chat', 'Four starters, a microphone and a text box.'],
        ['dictation', 'Voice to tracker', 'Speech lands in the text box, so you can fix it before sending.'],
        ['home', 'Home', 'Today’s focus first, then the goals still open.'],
        ['goal', 'A goal', 'A GitHub goal, with the week’s activity as a strip.'],
        ['goals', 'Goals', 'Active and finished goals together.'],
        ['work-block', 'Work block', 'A 25-minute timer that is easy to leave.'],
      ], { mockup: true }),
      ...shots('ontrack', [1600, 957], 'Main flow', [
        ['web-home', 'Website', 'The live site, in its dark theme.'],
        ['web-docs', 'Product docs', 'The design tokens are published on the site.'],
      ], { device: 'browser' }),
      ...shots('ontrack', ONTRACK, 'Onboarding', [
        ['onboarding-2', 'How it works', 'A tracker fills in while you read.'],
        ['onboarding-3', 'Try a goal', 'You can preview a tracker before making an account.'],
      ], { mockup: true }),
      ...shots('ontrack', ONTRACK, 'Settings', [
        ['settings', 'Settings', 'Voice, read-aloud and how often it checks in.'],
        ['you', 'You', 'Streak, goals shipped and the way out.'],
      ], { mockup: true }),
      ...shots('ontrack', ONTRACK, 'Empty and error', [
        ['not-found', 'Off track', 'The missing-page screen, with a way back.'],
      ], { mockup: true }),
    ],
    tokens: [
      { name: 'Turquoise', value: '#00C4B3', use: 'Progress' },
      { name: 'Navy', value: '#071E2D', use: 'Text, borders, shadows' },
      { name: 'Teal', value: '#006D6A', use: 'Success' },
      { name: 'Aqua', value: '#33D6C5', use: 'Highlights on dark' },
      { name: 'Canvas', value: '#F8FAFB', use: 'Background' },
    ],
    type: {
      display: 'Fraunces',
      displaySample: 'Say your goal.',
      body: 'DM Sans',
      bodySample: '3 of 5 deals. 60% shipped, 3 days left.',
    },
    systemNote: 'Two-pixel navy borders and solid shadows with no blur. Buttons sink into their shadow when pressed.',
    part: {
      title: 'An honest score',
      intro: 'The app’s scoring rules, for a goal of five in seven days. The AI can word the verdict, but it can’t change the number.',
    },
    problems: [
      {
        title: 'Verdicts an AI can’t inflate',
        problem: 'Ask a language model how you did and it tends to be kind.',
        decision: 'Plain Python works out the score from progress, pace and deadline. The model only adds words around it.',
        result: 'The same logs always give the same score, even when the AI service is down.',
      },
      {
        title: 'A list that wouldn’t scroll',
        problem: 'Scrolling the goals list only worked from the edges, because my pull-to-refresh gesture was taking the touch.',
        decision: 'I removed the custom gesture there. The list handles scrolling, its built-in control refreshes, and rows handle swipes.',
        result: 'Each gesture has one owner, so scrolling works from anywhere on the list.',
      },
      {
        title: 'Rows that belong to someone',
        problem: 'If the server made a mistake, one person’s goals could reach another.',
        decision: 'I wrote database policies that tie each row to its owner, as a second lock behind the API.',
        result: 'The database itself refuses a request for someone else’s goal.',
      },
    ],
    agents: {
      harness: ['OpenCode'],
      checked:
        'I tested on a phone as it was built. A design file mirrored the app screen by screen, so any difference was easy to see.',
      wrong: 'Swipe to delete ignored normal swipes. A friction setting halved every finger movement, so the row never travelled far enough.',
      caught: 'It only showed up on a real device. I lowered the friction and the distance needed.',
    },
  },
];

export const archive: ArchiveItem[] = [
  {
    slug: 'hashebi',
    title: 'Hashebi Global Services',
    line: 'Website for a construction and civil engineering firm.',
    about: [
      'A company website with services, a project gallery visitors can filter, and a contact form that checks its fields.',
      'I handled the whole job on a fixed contract, from requirements to deployment.',
    ],
    role: 'Contract developer',
    year: '2026',
    kind: 'client',
    stack: ['Next.js', 'TypeScript', 'Tailwind CSS'],
    links: [
      { label: 'Visit the site', href: 'https://www.hashebiglobal.com' },
      { label: 'Source code', href: 'https://github.com/manofval0r/hasheebi' },
    ],
    image: { src: '/exhibits/archive/hashebi.webp', width: 1600, height: 1000, alt: 'Hashebi home page with a dark construction site photo behind the headline' },
  },
  {
    slug: 'klos',
    title: 'Klo’s House of Fashion',
    line: 'Online shop for a fashion house.',
    about: [
      'A storefront in plain HTML, CSS and JavaScript, with GSAP for the scroll animation. There is no build step.',
      'The design changed direction once, after client feedback, to something much quieter.',
    ],
    role: 'Front-end developer',
    year: '2025',
    kind: 'client',
    stack: ['HTML', 'CSS', 'JavaScript', 'GSAP'],
    links: [
      { label: 'Visit the site', href: 'https://kloshouse.vercel.app' },
      { label: 'Source code', href: 'https://github.com/manofval0r/KLOS' },
    ],
    image: { src: '/exhibits/archive/klos.webp', width: 1600, height: 1000, alt: 'Klo’s home page in black and gold with a particle animation' },
  },
  {
    slug: 'sidedish',
    title: 'Sidedish Foods',
    line: 'Menu, ordering and accounts for a food business in Kano.',
    about: [
      'Customers browse the menu, fill a basket and check out. Behind it is a Node and Express server with accounts and order management.',
      'Sign-in uses hashed passwords or Google, and repeated attempts are rate limited.',
    ],
    role: 'Full-stack developer',
    year: '2025',
    kind: 'client',
    stack: ['Node.js', 'Express', 'HTML', 'CSS', 'JavaScript'],
    links: [
      { label: 'Visit the site', href: 'https://sidedishfoodsweb.vercel.app' },
      { label: 'Source code', href: 'https://github.com/manofval0r/websstt' },
    ],
    image: { src: '/exhibits/archive/sidedish.webp', width: 1600, height: 1000, alt: 'Sidedish Foods home page with a photo of rice and chicken' },
  },
  {
    slug: 'voicepatches',
    title: 'VoicePatches Consulting',
    line: 'Website for a speech therapy practice.',
    about: ['Explains the services, answers common questions and gives parents an easy way to book a consultation.'],
    role: 'Web developer',
    year: '2026',
    kind: 'client',
    stack: ['HTML', 'CSS', 'JavaScript'],
    links: [
      { label: 'Visit the site', href: 'https://voicepatches.vercel.app' },
      { label: 'Source code', href: 'https://github.com/manofval0r/voicepatches' },
    ],
    image: { src: '/exhibits/archive/voicepatches.webp', width: 1600, height: 1000, alt: 'VoicePatches home page with a large serif headline on white' },
  },
  {
    slug: 'pyramid',
    title: 'Pyramid Construction',
    line: 'Company site with a content manager for project photos.',
    about: ['A Next.js site and a small Python service, so the company can add projects and photos without a developer.'],
    role: 'Developer',
    year: '2026',
    kind: 'client',
    stack: ['Next.js', 'FastAPI', 'Python'],
    links: [],
  },
  {
    slug: 'pan-africa-schools',
    title: 'Pan-Africa Schools',
    line: 'Website for a group of schools.',
    about: ['Built with a small team.'],
    role: 'Team developer',
    year: '2026',
    kind: 'client',
    stack: ['HTML', 'CSS', 'JavaScript'],
    links: [],
    note: 'The site has photos of pupils, so no screenshots are shown here.',
  },
  {
    slug: 'ap-calculus',
    title: 'AP Calculus BC',
    line: 'Course site with enrolment, for a calculus teacher.',
    about: ['Course information, a syllabus, a student area and paid enrolment through Stripe.'],
    role: 'Developer',
    year: '2026',
    kind: 'client',
    stack: ['HTML', 'CSS', 'JavaScript', 'Google Apps Script', 'Stripe'],
    links: [],
    image: { src: '/exhibits/archive/ap-calculus.webp', width: 1600, height: 822, alt: 'AP Calculus BC course home page in navy and cream' },
  },
  {
    slug: 'emerson-consent',
    title: 'Consent workflow',
    line: 'Who may give, withdraw or override a client’s consent, enforced in the database.',
    about: [
      'Work from the Emerson internship programme. I wrote seven Postgres functions that move a consent record between states and log each move, plus tests for approval gates and denied access.',
      'My first test register recorded failures. Some functions didn’t check who was calling, and running tests as the database owner skipped the access rules I meant to test.',
    ],
    role: 'Intern, backend',
    year: '2026',
    kind: 'study',
    stack: ['Postgres', 'SQL', 'Row-level security', 'Python'],
    links: [{ label: 'Source code', href: 'https://github.com/manofval0r/week3-sandbox' }],
    flow: { caption: 'The main path of a consent record', steps: ['Requested', 'Granted', 'Withdrawn', 'Reconfirmed'] },
    note: 'Built and tested with made-up data only.',
  },
  {
    slug: 'doclens',
    title: 'DocLens',
    line: 'Reads notes, receipts and printed pages from a photo.',
    about: [
      'A small detection model works out what kind of document it is looking at, then the text is read and laid out to suit. It also recognises formulas and QR codes.',
      'I built the dataset and trained the model. It struggled with photos unlike its training set, so I widened the data and retrained. Accuracy on those photos went from 66.7% to 93.9% in my own test.',
    ],
    role: 'My own project',
    year: '2026',
    kind: 'product',
    stack: ['Python', 'FastAPI', 'YOLO11', 'Next.js', 'TypeScript'],
    links: [{ label: 'Source code', href: 'https://github.com/manofval0r/recochar1' }],
    flow: { caption: 'What happens to a photo', steps: ['Photo', 'Find the document', 'Read the text', 'Lay it out'] },
  },
  {
    slug: 'nutm-cybersecurity',
    title: 'NUTM Cybersecurity hub',
    line: 'Course files, timetable and assignments for my class.',
    about: [
      'Each course has a page with its files, videos and class details. The timetable and assignments sit beside them.',
      'Anyone can post an assignment without an account. The site gives the author a signed token, so it still knows who wrote it.',
    ],
    role: 'My own project',
    year: '2026',
    kind: 'product',
    stack: ['Next.js', 'TypeScript'],
    links: [
      { label: 'Visit the site', href: 'https://nutmcybersecurity.vercel.app' },
      { label: 'Source code', href: 'https://github.com/manofval0r/thehood' },
    ],
  },
  {
    slug: 'spotlogs',
    title: 'SpotLogs',
    line: 'Plans a truck trip and fills in the driver’s log sheets.',
    about: [
      'A driver enters a pickup and a drop-off. SpotLogs works out the route, finds fuel and rest stops, checks weather and traffic, and draws log sheets based on US driving-hour rules.',
      'Those lookups come from several public services, so the server runs them side by side and retries the ones that fail.',
    ],
    role: 'My own project',
    year: '2026',
    kind: 'product',
    stack: ['React', 'Django', 'Python', 'Leaflet'],
    links: [{ label: 'Source code', href: 'https://github.com/manofval0r/SpotLogs' }],
    flow: { caption: 'From two addresses to a log', steps: ['Addresses', 'Route', 'Stops and weather', 'Log sheets'] },
  },
  {
    slug: 'paperwork-agent',
    title: 'Paperwork Agent',
    line: 'Guides people through Nigerian registrations and permits.',
    about: [
      'The assistant collects documents, prepares the application and tracks it. A person approves anything that can’t be undone.',
      'Every screen says whether a connection is real, a sandbox or still needs setting up.',
    ],
    role: 'Supervised the project and worked on it. The commits are under a teammate’s account',
    year: '2026',
    kind: 'product',
    stack: ['Expo', 'Next.js', 'Express', 'Supabase'],
    links: [],
    flow: { caption: 'How a case moves', steps: ['Understand', 'Prepare', 'Submit', 'Track'] },
  },
  {
    slug: 'siwesflow',
    title: 'SIWESFlow',
    line: 'Tracks students through industrial training, from placement to certificate.',
    about: [
      'Students keep a logbook, supervisors review it and schools sign it off. I worked on the backend and across the stack.',
      'When two students accept the last place at the same moment, one gets it and the other is told it has gone.',
    ],
    role: 'Backend and full-stack developer',
    year: '2026',
    kind: 'product',
    stack: ['Node.js', 'Express', 'Prisma', 'Postgres'],
    links: [],
    flow: { caption: 'How a student finishes', steps: ['Student asks', 'Supervisor signs', 'School verifies', 'Certificate issued'] },
    note: 'A company owns this product, so its screens aren’t shown. The diagram is a simplified version of the flow.',
  },
  {
    slug: 'whats-next',
    title: 'What’s Next',
    line: 'Builds a learning roadmap for people starting in tech.',
    about: ['You say where you want to end up, and it makes a roadmap with projects along the way. Slow AI requests run in the background, so the page doesn’t time out.'],
    role: 'Team developer',
    year: '2025',
    kind: 'product',
    stack: ['React', 'Django', 'Celery', 'Redis'],
    links: [
      { label: 'Visit the site', href: 'https://whats-next-ate2.onrender.com' },
      { label: 'Source code', href: 'https://github.com/manofval0r/WHATS-NEXT' },
    ],
    image: { src: '/exhibits/archive/whats-next.webp', width: 1440, height: 900, alt: 'What’s Next home page with the headline Escape Tutorial Hell' },
  },
  {
    slug: 'adam',
    title: 'adam',
    line: 'Follow a coding agent’s session from your phone or another computer.',
    about: ['One shared record of what each agent did, so a session started on a desktop can be watched and approved from somewhere else.'],
    role: 'My own project',
    year: '2026',
    kind: 'tooling',
    stack: ['TypeScript', 'Postgres'],
    links: [],
    note: 'In progress.',
  },
  {
    slug: 'frontieror-agent',
    title: 'FrontierOR agent',
    line: 'An agent that writes optimisation algorithms for a competition.',
    about: [
      'It drafts several programs for a routing or scheduling problem, tests each one, and asks the model to improve the best. A program that breaks a rule or runs too close to the time limit is never saved.',
      'I also built a local test page for comparing runs side by side.',
    ],
    role: 'I wrote the agent, on top of the competition’s official starter kit',
    year: '2026',
    kind: 'tooling',
    stack: ['Python', 'OpenRouter'],
    links: [],
    flow: { caption: 'The loop', steps: ['Draft', 'Test', 'Improve', 'Save the best'] },
    note: 'The competition is still running and the code is private.',
  },
  {
    slug: 'designcraft',
    title: 'designcraft',
    line: 'A Claude Code plugin that teaches it design judgement.',
    about: ['Eleven skills covering type, colour, motion, accessibility and critique. A router loads only the ones a task needs, and the numbers in them cite their sources.'],
    role: 'My own project',
    year: '2026',
    kind: 'tooling',
    stack: ['Claude Code', 'Markdown'],
    links: [{ label: 'Source code', href: 'https://github.com/manofval0r/designcraft' }],
  },
  {
    slug: 'sourcefur',
    title: 'SourceFur',
    line: 'Fundraising for animal rescue, built around a yard of pets.',
    about: [
      'Visitors meet rescue animals in a small 3D yard, give coins and invite friends. Each invite link credits the person who sent it.',
      'A gift stays a pledge until the rescue confirms it, and only then counts as raised. That rule is tested against 10,000 random sequences of gifts.',
    ],
    role: 'My own project',
    year: '2026',
    kind: 'product',
    stack: ['TypeScript', 'Three.js'],
    links: [],
    flow: { caption: 'How a gift counts', steps: ['Coins', 'Pledge', 'Rescue confirms', 'Raised'] },
    note: 'In progress, for the PetFinder.my AI Fur Good hackathon. Payments are simulated and the code is private.',
  },
  {
    slug: 'pharmatrace',
    title: 'PharmaTrace',
    line: 'Demo for checking medicines and tracing who handled them.',
    about: ['A demo of medicine checks, custody records and shortage forecasts. If the live data can’t load, it switches to bundled data and says so.'],
    role: 'Team developer',
    year: '2026',
    kind: 'product',
    stack: ['TypeScript', 'Supabase'],
    links: [],
    note: 'All data in the demo is fictional.',
  },
  {
    slug: 'amber',
    title: 'Amber',
    line: 'Dispatch and fleet map for emergency medical teams.',
    about: ['Shows paramedics, vehicles and hospitals on one live map, with separate views for partners.'],
    role: 'Team developer',
    year: '2026',
    kind: 'product',
    stack: ['Next.js', 'TypeScript', 'Mapbox', 'Supabase'],
    links: [],
  },
  {
    slug: 'budgetfit',
    title: 'BudgetFit',
    line: 'Desktop budget tracker.',
    about: ['Income, spending and bills side by side, with charts and an export to CSV.'],
    role: 'My own project',
    year: '2026',
    kind: 'product',
    stack: ['Java', 'JavaFX', 'SQL'],
    links: [],
    image: { src: '/exhibits/archive/budgetfit.webp', width: 1600, height: 899, alt: 'BudgetFit desktop window with charts and three budget tables' },
  },
];

export const exhibits: Exhibit[] = flagships;

/** Addresses from the old site. next.config.ts turns these into redirects. */
export const oldSlugs: Record<string, string> = {
  'koji-ai-chief-of-staff': '/work/koji',
  'restaurant-website': '/work/sidedish',
  'klos-house-prototype': '/work/klos',
  'company-projects': '/work/voicepatches',
  'hashebi-global-services': '/work/hashebi',
  'ap-calculus-bc-platform': '/work/ap-calculus',
  'midwife-tracking-payroll-system': '/work',
  'the-junxtion-platform': '/work',
  'solar-market-trend-analyzer': '/work',
  'client-portfolio-websites': '/work',
  recengine: '/work',
  'davidowu-portfolio': '/work',
  'smthn-gd': '/work',
};

/** Find one of an exhibit's screens by its file name. */
export const screenOf = (exhibit: Exhibit, name: string): Screen | undefined =>
  exhibit.screens.find((s) => s.src === `/exhibits/${exhibit.slug}/${name}.webp`);
