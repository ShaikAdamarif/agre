'use client';
import { useEffect } from 'react';

export default function BubbleCursor() {
  useEffect(() => {
    let last = 0;
    function spawn(x: number, y: number) {
      const now = performance.now();
      if (now - last < 28) return;
      last = now;
      const el = document.createElement('div');
      el.className = 'bubble';
      const size = 14 + Math.random() * 22;
      el.style.width = `${size}px`;
      el.style.height = `${size}px`;
      el.style.left = `${x - size / 2}px`;
      el.style.top = `${y - size / 2}px`;
      document.body.appendChild(el);
      const drift = (Math.random() - 0.5) * 60;
      requestAnimationFrame(() => {
        el.style.transform = `translate(${drift}px,-80px) scale(0.4)`;
        el.style.opacity = '0';
      });
      setTimeout(() => el.remove(), 700);
    }
    function onMove(e: MouseEvent) { spawn(e.clientX, e.clientY); }
    function onTouch(e: TouchEvent) {
      for (const t of Array.from(e.touches)) spawn(t.clientX, t.clientY);
    }
    window.addEventListener('mousemove', onMove);
    window.addEventListener('touchmove', onTouch, { passive: true });
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('touchmove', onTouch);
    };
  }, []);
  return null;
}
