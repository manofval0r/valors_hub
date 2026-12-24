import type { ComponentType } from 'react';
import { Chain, Filter, Keys } from './annie';
import { Drift, Ledger, Rollback } from './coit';
import { Letters, Queue, SharedRules } from './jadaraya';
import type { SceneProps } from './kit';
import { Joined, Preview, Strays } from './koji';
import { Gesture, Rows, Score } from './ontrack';
import { Floor, Handover, Offer } from './supplai';
import { Cascade, Clock, Fuzzy } from './waywarrd';

/** One scene per problem, in the order data/exhibits.ts lists them. */
export const scenes: Record<string, ComponentType<SceneProps>[]> = {
  coit: [Ledger, Drift, Rollback],
  jadaraya: [SharedRules, Letters, Queue],
  annie: [Filter, Keys, Chain],
  waywarrd: [Fuzzy, Clock, Cascade],
  koji: [Preview, Joined, Strays],
  supplai: [Floor, Offer, Handover],
  ontrack: [Score, Gesture, Rows],
};
