import type { ComponentType } from 'react';
import Annie from './Annie';
import Coit from './Coit';
import Jadaraya from './Jadaraya';
import Koji from './Koji';
import OnTrack from './OnTrack';
import Supplai from './Supplai';
import Waywarrd from './Waywarrd';

export const parts: Record<string, ComponentType> = {
  coit: Coit, jadaraya: Jadaraya, annie: Annie, waywarrd: Waywarrd, koji: Koji, supplai: Supplai, ontrack: OnTrack,
};
