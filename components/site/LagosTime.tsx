'use client';

import { useEffect, useState } from 'react';

const read = () => new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Lagos' });

export default function LagosTime() {
  const [time, setTime] = useState('');
  useEffect(() => {
    const tick = () => setTime(read());
    tick();
    const timer = setInterval(tick, 10_000);
    return () => clearInterval(timer);
  }, []);
  return <>Lagos, Nigeria{time && <>, where it’s <time>{time}</time></>}</>;
}
