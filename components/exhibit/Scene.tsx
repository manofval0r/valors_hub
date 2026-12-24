import Image from 'next/image';
import type { CSSProperties, ReactNode } from 'react';
import { screenOf, type Exhibit } from '@/data/exhibits';
import DeviceFrame from './DeviceFrame';
import { RARITY, scoreGoal, splitPayment } from './parts/logic';

const money = (cents: number) => `$${(cents / 100).toFixed(2)}`;

/** One prop per product, drawn from what the product really does. Placed by data-slug in exhibit.css. */
const PROPS: Record<string, (e: Exhibit) => ReactNode> = {
  coit: () => {
    const p = splitPayment(4500, 500);
    return (
      <div className="prop receipt">
        <p><span>Charged once</span><b>{money(p.total)}</b></p>
        <div className="split">
          <i data-tone="pro" style={{ flexGrow: p.professional }} /><i data-tone="platform" style={{ flexGrow: p.platform }} /><i data-tone="card" style={{ flexGrow: p.cardFee }} />
        </div>
        <p data-tone="pro"><span>Barber</span><b>{money(p.professional)}</b></p>
        <p data-tone="platform"><span>Platform</span><b>{money(p.platform)}</b></p>
        <p data-tone="card"><span>Card fee</span><b>{money(p.cardFee)}</b></p>
      </div>
    );
  },
  jadaraya: () => (
    <>
      <svg className="prop road" viewBox="0 0 600 700" preserveAspectRatio="none">
        <path d="M-40 640C160 640 120 470 300 460S560 400 480 260 260 180 330 40 520 -60 640 -40" />
        <path d="M-40 640C160 640 120 470 300 460S560 400 480 260 260 180 330 40 520 -60 640 -40" />
      </svg>
      <ul className="prop letters" lang="ha">{['ɓ', 'ƙ', 'ọ'].map((l) => <li key={l}>{l}</li>)}</ul>
    </>
  ),
  annie: () => (
    <ol className="prop entries">
      <li><b>01</b>Message arrived</li>
      <li data-stop><b>02</b>Instructions found, message blocked</li>
      <li><b>03</b>Nothing reached the model</li>
    </ol>
  ),
  waywarrd: (e) => (
    <>
      <svg className="prop dial" viewBox="0 0 200 200">
        <circle cx="100" cy="100" r="92" /><circle cx="100" cy="100" r="76" />
        {Array.from({ length: 12 }, (_, i) => <path key={i} d="M100 14V28" transform={`rotate(${i * 30} 100 100)`} />)}
        <path className="hand" d="M100 118 94 100 100 30 106 100Z" />
        <path className="hand hand-red" d="M100 112 95 100 100 50 105 100Z" />
        <circle className="hub" cx="100" cy="100" r="7" />
      </svg>
      {e.cast?.map((c, i) => <Image key={c.src} className={`prop cast cast-${i}`} src={c.src} width={c.width} height={c.height} alt="" sizes="280px" draggable={false} />)}
      <ul className="prop tiers">
        {Object.values(RARITY).map((t) => <li key={t.label} style={{ '--tier': t.color } as CSSProperties}>{t.label}<b>{t.points}</b></li>)}
      </ul>
    </>
  ),
  supplai: () => (
    <svg className="prop route" viewBox="0 0 700 260">
      <path d="M40 200C180 200 150 60 330 70S520 210 660 60" />
      <circle cx="40" cy="200" r="22" /><path className="cross" d="M40 190v20M30 200h20" />
      <circle cx="660" cy="60" r="22" /><path className="cross" d="M660 50v20M650 60h20" />
      <circle className="rider" cx="330" cy="70" r="13" />
    </svg>
  ),
  koji: () => (
    <div className="prop countdown">
      <p>3d 02h 21m</p>
      <ol><li>16:00</li><li>19:00</li><li data-new>20:30</li></ol>
    </div>
  ),
  ontrack: () => {
    const { score } = scoreGoal(3, 5, 0.6, false);
    return (
      <div className="prop goal">
        <p className="said">“I want to run five times this week”</p>
        <div className="goal-card">
          <p><b>3</b> of 5 runs</p>
          <div className="segments">{[0, 1, 2, 3, 4].map((i) => <i key={i} data-on={i < 3 || undefined} />)}</div>
          <p>Score so far <b>{score}</b></p>
        </div>
      </div>
    );
  },
};

/** The devices, mascot and prop of an exhibit. Decorative: the words beside it say the same. */
export default function Scene({ exhibit, priority }: { exhibit: Exhibit; priority?: boolean }) {
  return (
    <div className="art" aria-hidden="true">
      {PROPS[exhibit.slug]?.(exhibit)}
      {exhibit.lead.map((name, i) => {
        const screen = screenOf(exhibit, name);
        return (
          <div key={name} className={`shot shot-${i + 1}`}>
            <DeviceFrame
              screen={screen}
              device={exhibit.theme.device}
              address={exhibit.address}
              sizes={screen.width > screen.height ? '(max-width: 800px) 130vw, 900px' : '(max-width: 800px) 50vw, 340px'}
              priority={priority}
              decorative
            />
          </div>
        );
      })}
      {exhibit.mascot && <Image className="mascot" {...exhibit.mascot} alt="" sizes="(max-width: 800px) 70vw, 520px" draggable={false} />}
    </div>
  );
}
