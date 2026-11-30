import React, { useEffect, useRef } from 'react';

/* Soft particles that drift and are pushed away by the cursor */
export function ParticleField() {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current; const ctx = c.getContext('2d');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w, h, raf; const mouse = { x: -999, y: -999 };
    const resize = () => { w = c.width = window.innerWidth; h = c.height = window.innerHeight; };
    resize();
    const n = reduce ? 0 : Math.min(70, Math.floor(w / 24));
    const ps = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, r: 1 + Math.random() * 2.5, vx: (Math.random() - .5) * .3, vy: -.15 - Math.random() * .4 }));
    const accent = () => getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#38bdf8';
    const tick = () => {
      ctx.clearRect(0, 0, w, h); ctx.fillStyle = accent();
      for (const p of ps) {
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
        if (d < 120) { p.x += dx / d * 2; p.y += dy / d * 2; }
        p.x += p.vx; p.y += p.vy;
        if (p.y < -5) { p.y = h + 5; p.x = Math.random() * w; }
        if (p.x < -5) p.x = w + 5; if (p.x > w + 5) p.x = -5;
        ctx.globalAlpha = .35; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
      }
      raf = requestAnimationFrame(tick);
    };
    tick();
    const mv = (e) => { mouse.x = e.clientX; mouse.y = e.clientY; };
    window.addEventListener('mousemove', mv); window.addEventListener('resize', resize);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('mousemove', mv); window.removeEventListener('resize', resize); };
  }, []);
  return <canvas ref={ref} className="particle-canvas" aria-hidden="true" />;
}

/* Glow that follows the cursor + scroll progress bar */
export function CursorGlow() {
  const g = useRef(null); const bar = useRef(null);
  useEffect(() => {
    const mv = (e) => { if (g.current) g.current.style.transform = `translate(${e.clientX - 200}px, ${e.clientY - 200}px)`; };
    const sc = () => { const d = document.documentElement; if (bar.current) bar.current.style.transform = `scaleX(${d.scrollTop / Math.max(1, d.scrollHeight - d.clientHeight)})`; };
    window.addEventListener('mousemove', mv); window.addEventListener('scroll', sc, { passive: true });
    return () => { window.removeEventListener('mousemove', mv); window.removeEventListener('scroll', sc); };
  }, []);
  return (<><div ref={bar} className="scroll-bar" /><div ref={g} className="cursor-glow" aria-hidden="true" /></>);
}

/* Reveal-on-scroll wrapper */
export function Reveal({ children, className = '', delay = 0 }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add('in'); io.disconnect(); } }, { threshold: .15 });
    io.observe(el); return () => io.disconnect();
  }, []);
  return <div ref={ref} className={`reveal ${className}`} style={{ transitionDelay: `${delay}ms` }}>{children}</div>;
}

/* 3D tilt card */
export function Tilt({ children, className = '' }) {
  const ref = useRef(null);
  const move = (e) => {
    const r = ref.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    ref.current.style.transform = `perspective(800px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateY(-4px)`;
  };
  const leave = () => { ref.current.style.transform = ''; };
  return <div ref={ref} className={`tilt ${className}`} onMouseMove={move} onMouseLeave={leave}>{children}</div>;
}

/* Count-up number */
export function CountUp({ value }) {
  const [v, setV] = React.useState(0);
  useEffect(() => {
    let raf, start; const from = 0;
    const step = (t) => { start = start || t; const p = Math.min(1, (t - start) / 700); setV(Math.round(from + (value - from) * p)); if (p < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step); return () => cancelAnimationFrame(raf);
  }, [value]);
  return <>{v}</>;
}

/* Animated "GIF-style" scenes drawn in SVG/CSS so they work offline */
export function CoachScene({ variant = 'meditate' }) {
  return (
    <div className={`scene scene-${variant}`} aria-hidden="true">
      <div className="sun" />
      <svg viewBox="0 0 200 200" className="scene-svg">
        <circle className="halo" cx="100" cy="92" r="46" />
        <circle cx="100" cy="64" r="16" className="head" />
        <path className="body" d="M64 140c0-28 16-50 36-50s36 22 36 50c0 6-10 12-36 12s-36-6-36-12z" />
        <path className="arm" d="M70 118c10 14 22 20 30 20s20-6 30-20" />
        <ellipse cx="100" cy="158" rx="58" ry="8" className="mat" />
      </svg>
      <span className="note n1">♪</span><span className="note n2">♫</span><span className="note n3">♪</span>
      <div className="leaf l1" /><div className="leaf l2" /><div className="leaf l3" />
    </div>
  );
}
