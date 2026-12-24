'use client';

import { useState } from 'react';
import { canLend } from './logic';

const STOCK = 80;
const FLOOR = 20;

export default function Supplai() {
  const [quantity, setQuantity] = useState(20);
  const left = STOCK - quantity;
  const ok = canLend(STOCK, quantity, FLOOR);
  return (
    <div className="part part-supplai">
      <div className="part-controls">
        <p className="part-small">Oral rehydration salts</p>
        <div className="stepper">
          <button type="button" aria-label="Ask for 10 fewer" disabled={quantity <= 10} onClick={() => setQuantity(quantity - 10)}>−</button>
          <p className="part-big">{quantity}</p>
          <button type="button" aria-label="Ask for 10 more" disabled={quantity >= STOCK} onClick={() => setQuantity(quantity + 10)}>+</button>
        </div>
        <p className="part-small">sachets</p>
      </div>
      <div>
        <div className="stock" aria-hidden="true">
          <i data-ok={ok} style={{ width: `${(left / STOCK) * 100}%` }} />
          <b style={{ left: `${(FLOOR / STOCK) * 100}%` }} />
        </div>
        <div className="axis"><span>{left} left after</span><span>Floor {FLOOR}</span></div>
        <p className="verdict" data-ok={ok} aria-live="polite">
          {ok
            ? 'This clinic can lend. Supplai would send it an offer.'
            : 'No match. This clinic would drop below its floor, so it is never asked.'}
        </p>
      </div>
    </div>
  );
}
