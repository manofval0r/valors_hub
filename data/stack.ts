// What each product really uses, read from its package files, migrations and workflows on 2026-12-23.
// Slugs match data/exhibits.ts.

export interface Tool {
  name: string;
  in: string[];
  /** Smaller projects in the archive that use it too. */
  also?: string[];
}

const ALL = ['coit', 'jadaraya', 'waywarrd', 'supplai', 'ontrack', 'annie', 'koji'];

export const stackGroups: { title: string; note: string; tools: Tool[] }[] = [
  {
    title: 'Apps and websites',
    note: 'One codebase for Android, iOS and often the web too.',
    tools: [
      { name: 'TypeScript', in: ALL, also: ['hashebi', 'doclens', 'nutm-cybersecurity', 'adam', 'sourcefur', 'pharmatrace', 'amber'] },
      { name: 'React Native and Expo', in: ['coit', 'jadaraya', 'waywarrd', 'supplai', 'ontrack', 'koji'], also: ['paperwork-agent'] },
      { name: 'Next.js', in: ['coit', 'jadaraya', 'supplai', 'koji'], also: ['hashebi', 'pyramid', 'doclens', 'nutm-cybersecurity', 'paperwork-agent', 'amber'] },
      { name: 'Tailwind CSS', in: ['coit', 'ontrack', 'annie'], also: ['hashebi'] },
    ],
  },
  {
    title: 'Servers and data',
    note: 'Postgres for most of it. Workers for the game and for Annie.',
    tools: [
      { name: 'Postgres and Supabase', in: ['coit', 'supplai', 'ontrack', 'koji'], also: ['emerson-consent', 'siwesflow', 'adam', 'paperwork-agent', 'pharmatrace', 'amber'] },
      { name: 'Cloudflare Workers and D1', in: ['waywarrd', 'annie'] },
      { name: 'Python', in: ['jadaraya', 'ontrack'], also: ['doclens', 'spotlogs', 'pyramid', 'emerson-consent', 'whats-next', 'frontieror-agent'] },
      { name: 'Stripe', in: ['coit'], also: ['ap-calculus'] },
    ],
  },
  {
    title: 'Tests and safety',
    note: 'These catch mistakes whether a person or an agent wrote the code.',
    tools: [
      { name: 'Automated tests', in: ALL, also: ['emerson-consent', 'sourcefur'] },
      { name: 'Row-level security', in: ['coit', 'supplai', 'ontrack', 'koji'], also: ['emerson-consent'] },
      { name: 'Checks on every push', in: ['coit', 'supplai', 'ontrack', 'annie', 'koji'] },
    ],
  },
];
