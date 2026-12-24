export type World = 'ink' | 'slate' | 'paper';

export const WORLDS: { id: World; label: string; ground: string }[] = [
  { id: 'ink', label: 'Ink', ground: '#0B1424' },
  { id: 'slate', label: 'Slate', ground: '#1D2127' },
  { id: 'paper', label: 'Paper', ground: '#E8ECF1' },
];

/** Runs before the first paint, so a stored choice never flashes. */
export const worldScript = `(function(){var g={${WORLDS.map((w) => `${w.id}:"${w.ground}"`).join()}},w;try{w=localStorage.getItem("world")}catch(e){}if(!g[w])w="ink";document.documentElement.dataset.world=w;var m=document.querySelector('meta[name="theme-color"]');if(m)m.content=g[w]})()`;
