'use client';
import { useMemo } from 'react';

export default function Sparkles({ count = 30 }: { count?: number }) {
  const items = useMemo(() => Array.from({ length: count }).map((_, i) => ({
    id: i,
    top: Math.random() * 100,
    left: Math.random() * 100,
    size: 4 + Math.random() * 10,
    delay: Math.random() * 3,
    dur: 2 + Math.random() * 3,
  })), [count]);
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {items.map(s => (
        <span key={s.id} className="sparkle" style={{
          top: `${s.top}%`, left: `${s.left}%`,
          width: s.size, height: s.size,
          animationDelay: `${s.delay}s`, animationDuration: `${s.dur}s`,
        }} />
      ))}
    </div>
  );
}
