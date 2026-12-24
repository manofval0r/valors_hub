'use client';

import { useState } from 'react';
import { splitPayment } from './logic';

const money = (cents: number) => `$${(cents / 100).toFixed(2)}`;

export default function Coit() {
  const [price, setPrice] = useState(45);
  const [tip, setTip] = useState(5);
  const p = splitPayment(price * 100, tip * 100);
  const rows = [
    { name: 'Professional', value: p.professional, tone: 'pro' },
    { name: 'Platform fee', value: p.platform, tone: 'platform' },
    { name: 'Card fee', value: p.cardFee, tone: 'card' },
  ];
  return (
    <div className="part part-coit">
      <div className="part-controls">
        <label>
          Service price <output>{money(price * 100)}</output>
          <input type="range" min={10} max={150} step={5} value={price} onChange={(e) => setPrice(+e.target.value)} />
        </label>
        <div className="btn-row" role="group" aria-label="Tip">
          {[0, 5, 10].map((t) => (
            <button key={t} type="button" className="btn" aria-pressed={t === tip} onClick={() => setTip(t)}>
              {t ? `$${t} tip` : 'No tip'}
            </button>
          ))}
        </div>
      </div>
      <div aria-live="polite">
        <p className="part-big">{money(p.total)}</p>
        <p className="part-small">charged to the client once</p>
        <div className="split" aria-hidden="true">
          {rows.map((r) => <i key={r.tone} data-tone={r.tone} style={{ flexGrow: r.value }} />)}
        </div>
        <dl className="split-rows">
          {rows.map((r) => (
            <div key={r.tone} data-tone={r.tone}><dt>{r.name}</dt><dd>{money(r.value)}</dd></div>
          ))}
        </dl>
      </div>
    </div>
  );
}
