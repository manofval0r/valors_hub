// Who David is. Visitor-facing copy for the home page, plus the CV library.

export const personalInfo = {
  name: 'David Idowu',
  title: 'Agentic Software Engineer',
  definition:
    'I build mobile apps, websites and whole products with coding agents. They write quickly. I decide what gets built, read what comes back and test it before it ships.',
};

export const contactInfo = {
  email: 'apexheightgames.valor@gmail.com',
  phone: '07037000448',
  socials: {
    github: 'https://github.com/manofval0r',
    linkedin: 'https://www.linkedin.com/in/david-idowu',
  },
};

export const story = {
  heading: 'I study how software breaks, so I build it more carefully.',
  paragraphs: [
    'I’m in Lagos, reading Cybersecurity Science at NUTM. Most of what I know about engineering came from shipping: first websites for local businesses, then full-stack apps, and this year mostly mobile.',
    'I work with Claude Code, Antigravity and OpenCode. They let me take on a language app with its own voice pipeline, or a booking marketplace with real payment rules, without a big team. They also make confident mistakes, so I keep tests, merge rules and a person reading the changes.',
    'My security studies show up in small habits. I count money in whole cents, let the database refuse what it should refuse, and keep secrets away from the model.',
  ],
};

export const profile = [
  { label: 'Based in', value: 'Lagos, Nigeria' },
  { label: 'Open to', value: 'Remote and hybrid work' },
  { label: 'Studying', value: 'B.Sc. Cybersecurity Science, NUTM' },
  { label: 'Works with', value: 'Claude Code, Antigravity, OpenCode' },
];

export const nowItems = [
  {
    label: 'Building',
    title: 'Jadaraya, in Yoruba',
    text: 'Hausa came first. Recorded Yoruba phrases are going into the phone app’s preview builds now.',
    href: '/work/jadaraya',
  },
  {
    label: 'Shipping',
    title: 'Coit’s money paths',
    text: 'Refunds, cancellations and closing an account while a payout is still owed.',
    href: '/work/coit',
  },
  {
    label: 'Reading',
    title: 'Designing Data-Intensive Applications',
    text: 'Martin Kleppmann, on how data stays correct when parts of a system fail.',
  },
  {
    label: 'Studying',
    title: 'Threat modelling',
    text: 'Network defence, cryptography and working out who would attack a system, and how.',
  },
];

export const principles = [
  {
    title: 'Put the limit in code',
    text: 'A model can be talked out of its instructions. In Annie, an action that can’t be undone needs a one-time approval that the server checks.',
    href: '/work/annie',
    link: 'How Annie does it',
  },
  {
    title: 'Refuse at the lowest layer',
    text: 'If the API makes a mistake, the database should still say no. OnTrack ties every row to its owner underneath the server.',
    href: '/work/ontrack',
    link: 'OnTrack’s second lock',
  },
  {
    title: 'Say what wasn’t tested',
    text: 'Every Jadaraya pull request lists what was checked and what wasn’t. An agent can’t merge until I approve that specific request.',
    href: '/work/jadaraya',
    link: 'The rules agents follow',
  },
  {
    title: 'Never guess with money',
    text: 'Coit’s sums run on the server in whole cents. The phone only shows the answer.',
    href: '/work/coit',
    link: 'Follow a payment',
  },
];

/** Real defects from my own public repositories, for the reviewer on the home page. */
export interface Case {
  slug: string;
  product: string;
  task: string;
  file: string;
  lines: string[];
  /** Index of the line to block. */
  bad: number;
  hint: string;
  outcome: string;
  fix: string[];
  commit: string;
  href: string;
}

export const cases: Case[] = [
  {
    slug: 'annie',
    product: 'Annie',
    task: 'Clean an incoming message, then ask the model what the sender wants.',
    file: 'src/core/orchestrator.ts',
    lines: [
      'const sanitised = sanitiseExternalData(msg.text);',
      'const parsed = await parseIntent(',
      '  sanitised.clean || msg.text,',
      '  controller.signal,',
      '  now,',
      ');',
    ],
    bad: 2,
    hint: 'What is sanitised.clean when every line of the message was hostile?',
    outcome:
      'When the whole message was hostile, the clean text was empty. An empty string is falsy, so the raw attack went to the model. A review caught it before the merge.',
    fix: [
      'if (!sanitised.clean && sanitised.suspicions.length > 0) {',
      '  return finishRun(db, runId, "quarantined", …);',
      '}',
      'const parsed = await parseIntent(sanitised.clean, …);',
    ],
    commit: 'e3bc85c',
    href: 'https://github.com/manofval0r/annie',
  },
  {
    slug: 'supplai',
    product: 'Supplai',
    task: 'One clinic asks for stock by text. The clinic lending it has to confirm.',
    file: 'src/sms/memory-repository.ts',
    lines: [
      'this.offers.set(reference, {',
      '  phone: input.phone,',
      '  reference,',
      '  match,',
      "  state: 'offered',",
      '});',
    ],
    bad: 1,
    hint: 'input.phone belongs to whoever sent the request. Who is supposed to say yes?',
    outcome:
      'The offer was tied to the clinic that asked. It could text CONFIRM and agree to give away another clinic’s medicine, while the lender was never asked.',
    fix: [
      '  sourcePhone: supplier.phone,',
      '…',
      'if (!offer || offer.sourcePhone !== input.actorPhone)',
      "  return Promise.resolve('not_found');",
    ],
    commit: '6ea774b',
    href: 'https://github.com/manofval0r/Supplai',
  },
  {
    slug: 'ontrack',
    product: 'OnTrack',
    task: 'Let people swipe a goal to the left to delete it.',
    file: 'app/(tabs)/goals.tsx',
    lines: [
      '<Swipeable',
      '  renderRightActions={() => renderRightActions(item)}',
      '  overshootRight={false}',
      '  friction={2}',
      '  leftThreshold={0}',
      '  rightThreshold={40}',
      '>',
    ],
    bad: 3,
    hint: 'How far does the row move when a thumb moves 60 pixels?',
    outcome:
      'Friction of 2 halves every movement, so an ordinary swipe never reached the threshold. It only showed up on a real phone.',
    fix: ['  friction={1}', '  rightThreshold={32}'],
    commit: '039d091',
    href: 'https://github.com/manofval0r/ontrack',
  },
];

export const contactIntro =
  'Tell me what you’re hiring for, or what you want built.';

export interface ExperienceItem {
  role: string;
  company: string;
  place: string;
  start: string;
  end: string;
  /** Months since January 2024, for the rail. */
  from: number;
  to: number;
  impact: string;
  details: string[];
  href?: string;
}

export const experience: ExperienceItem[] = [
  {
    role: 'Software Engineer',
    company: 'Coit',
    place: 'Remote',
    start: '2026',
    end: 'Present',
    from: 24,
    to: 36,
    impact: 'Main engineer on a booking marketplace, from the phone app to the payment rules.',
    details: [
      'Built the Expo app, the Next.js admin and booking page, and the Supabase database behind them.',
      'Wrote the payment logic for Stripe Connect: charges, refunds, payouts and a ledger kept in whole cents.',
      'Set up a release check that compares the live database with the code and runs the money tests.',
    ],
    href: '/work/coit',
  },
  {
    role: 'AI Transformation Intern',
    company: 'AXA Mansard Nigeria',
    place: 'Lagos',
    start: 'Jul 2026',
    end: 'Sep 2026',
    from: 30,
    to: 33,
    impact: 'Built the dashboard that measures how ready the company’s staff are for AI.',
    details: [
      'Made the AI Literacy and Readiness Index in Power BI, along with the Power Query dataset that feeds it.',
      'Automated vendor reminders in Power Automate and recovered a weekend run that had failed. Progress on vendor automation was reported to the CEO.',
      'Ran the emails for a company data hackathon and wrote the team’s research report on adopting AI.',
    ],
  },
  {
    role: 'Contract Web Developer',
    company: 'Hashebi Global Services',
    place: 'Remote',
    start: 'Jan 2026',
    end: 'Feb 2026',
    from: 24,
    to: 26,
    impact: 'Took a construction firm’s website from first call to launch, alone and on a fixed contract.',
    details: [
      'Agreed the scope, designed and built the site in Next.js, and put it live.',
      'Handled every revision and the handover directly with the client.',
    ],
    href: '/work/hashebi',
  },
  {
    role: 'Front-end Developer',
    company: 'Klo’s House of Fashion',
    place: 'Remote',
    start: 'Aug 2025',
    end: 'Present',
    from: 19,
    to: 36,
    impact: 'Built the online shop, then rebuilt its look when the client wanted something quieter.',
    details: ['Plain HTML, CSS and JavaScript with GSAP, so there is no build step to maintain.'],
    href: '/work/klos',
  },
  {
    role: 'Full-stack Developer',
    company: 'Sidedish Foods',
    place: 'Remote',
    start: 'Apr 2025',
    end: 'Present',
    from: 15,
    to: 36,
    impact: 'Built online ordering for a food business in Kano, and still look after it.',
    details: [
      'Menu, basket, checkout, accounts and order management on Node and Express.',
      'Hashed passwords, Google sign-in checked on the server, and limits on repeated attempts.',
    ],
    href: '/work/sidedish',
  },
  {
    role: 'Hackathon Team Lead',
    company: 'Undefined Variables, NUTM',
    place: 'Lagos',
    start: '2024',
    end: 'Present',
    from: 0,
    to: 36,
    impact: 'Led a student team through two university hackathons.',
    details: ['We built EMIA, a microinsurance platform for Nigerian businesses, with a chatbot and dynamic pricing.'],
  },
];

export const proof = [
  {
    figure: '30 of 30',
    title: 'attack cases stopped',
    text: 'Annie’s test pack of hostile messages, including the 20 official hackathon files.',
    href: '/work/annie',
  },
  {
    figure: '93.9%',
    title: 'accuracy on unfamiliar photos',
    text: 'Up from 66.7% after I widened DocLens’s training data. Measured on my own test set.',
    href: '/work/doclens',
  },
  {
    figure: '1 of 2',
    title: 'gets the last placement',
    text: 'When two students accept at the same moment, SIWESFlow gives it to one and tells the other it has gone.',
    href: '/work/siwesflow',
  },
  {
    figure: '7 moves',
    title: 'a consent record can make',
    text: 'Each one is a Postgres function that logs itself, written during the Emerson internship programme.',
    href: '/work/emerson-consent',
  },
];

export const education = {
  degree: 'B.Sc. Cybersecurity Science',
  school: 'Nigerian University of Technology and Management (NUTM)',
  dates: '2024 to present',
  focus: 'Network and application security, cryptography, secure design and threat modelling.',
};

export const certifications: { name: string; issuer: string; year: string; url?: string }[] = [
  { name: 'Claude Code 4: Agentic Coding for Professional Developers', issuer: 'LinkedIn Learning', year: '2026' },
  { name: 'AI-Powered Software Development: Coding, Testing, and System Design', issuer: 'LinkedIn Learning', year: '2026' },
  { name: 'Advanced Prompting with GitHub Copilot', issuer: 'LinkedIn Learning', year: '2026' },
  { name: 'AI Fluency for Students', issuer: 'LinkedIn Learning', year: '2026' },
  { name: 'Responsive Web Design', issuer: 'freeCodeCamp', year: '2025', url: '/certificates/responsive-web-design.png' },
  { name: 'Learning Git and GitHub', issuer: 'LinkedIn Learning', year: '2025' },
];

export interface Resume {
  id: string;
  role: string;
  description: string;
  url: string;
  isPrimary?: boolean;
}

export const resumes: Resume[] = [
  {
    id: '1',
    role: 'Software Engineer',
    description: 'The full picture: web, mobile, security and AI work',
    url: '/resumes/SWE_David_Idowu.pdf',
    isPrimary: true,
  },
  {
    id: '2',
    role: 'Full-Stack Developer',
    description: 'React, Next.js, Django, Node.js and PostgreSQL',
    url: '/resumes/Full Stack Developer.pdf',
  },
  {
    id: '3',
    role: 'AI Product Engineer',
    description: 'Products built around language models and agents',
    url: '/resumes/AI Product Engineer.pdf',
  },
  {
    id: '4',
    role: 'Mobile Developer',
    description: 'React Native, Expo, Reanimated and Supabase',
    url: '/resumes/Mobile Developer.pdf',
  },
  {
    id: '5',
    role: 'Web Developer',
    description: 'TypeScript, Tailwind CSS and Next.js',
    url: '/resumes/Web Developer.pdf',
  },
  {
    id: '6',
    role: 'AI Developer',
    description: 'Agent workflows, prototypes and checked model output',
    url: '/resumes/Vibe Coder and AI Developer Resume.pdf',
  },
  {
    id: '7',
    role: 'WordPress Developer',
    description: 'Themes, templates and client business sites',
    url: '/resumes/Wordpress oriented Web Developer.pdf',
  },
];
