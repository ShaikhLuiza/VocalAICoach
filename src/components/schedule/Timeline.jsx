import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { CATS, catOf, toMin, fmtTime, dur, fmtDur } from '../../lib/life';
import { Check, Lock, Mic } from 'lucide-react';

/* Gantt-style day timeline. Lanes = categories (interactive) or one strip (compact). */
export function Timeline({ items = [], compact }) {
  const { viewMode, doneIds, toggleDone, navigateTo, setTranscript } = useApp();
  const isCompact = compact ?? viewMode === 'compact';
  const [sel, setSel] = useState(null);
  const [now, setNow] = useState(new Date());
  useEffect(() => { const i = setInterval(() => setNow(new Date()), 30000); return () => clearInterval(i); }, []);

  const todays = items.filter((i) => !i.dayOffset);
  if (!todays.length) return <div className="empty-state"><p>No blocks planned for today.</p></div>;
  const lo = Math.max(0, Math.floor(Math.min(...todays.map((i) => toMin(i.start)), 360) / 60) * 60);
  const hi = Math.min(1440, Math.ceil(Math.max(...todays.map((i) => toMin(i.end)), 1320) / 60) * 60);
  const span = hi - lo;
  const pos = (m) => `${((m - lo) / span) * 100}%`;
  const hours = []; for (let m = lo; m <= hi; m += 60) hours.push(m);
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const lanes = isCompact ? [['all', todays]] : Object.keys(CATS).map((k) => [k, todays.filter((i) => catOf(i) === k)]).filter(([, l]) => l.length);
  const isDone = (i) => i.status === 'completed' || doneIds.includes(i.id);
  const picked = todays.find((i) => i.id === sel);

  return (
    <div className={`tl ${isCompact ? 'tl-compact' : ''}`}>
      <div className="tl-scroll">
        <div className="tl-board">
          <div className="tl-axis">
            {hours.map((m, idx) => <span key={m} style={{ left: pos(m) }} className={idx % 2 && span > 840 ? 'alt' : ''}>{m / 60 === 12 ? '12p' : m / 60 > 12 ? `${m / 60 - 12}p` : `${m / 60}a`}</span>)}
          </div>
          {lanes.map(([k, list]) => (
            <div className="tl-lane" key={k}>
              {!isCompact && <div className="tl-lane-name"><i style={{ background: CATS[k].color }} />{CATS[k].label}</div>}
              <div className="tl-track">
                {hours.map((m) => <b key={m} className="tl-grid" style={{ left: pos(m) }} />)}
                {list.map((i) => {
                  const c = CATS[catOf(i)].color; const w = ((toMin(i.end) - toMin(i.start)) / span) * 100;
                  return (
                    <button key={i.id} type="button" onClick={() => setSel(sel === i.id ? null : i.id)}
                      className={`tl-block ${isDone(i) ? 'done' : ''} ${sel === i.id ? 'sel' : ''}`}
                      style={{ left: pos(toMin(i.start)), width: `${w}%`, '--c': c }} title={`${i.title} · ${fmtTime(i.start)}–${fmtTime(i.end)}`}>
                      {i.fixed && <Lock size={10} />}<span>{isCompact && w < 9 ? '' : i.title}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
          {nowMin >= lo && nowMin <= hi && <div className="tl-now" style={{ left: `calc(${isCompact ? 0 : 118}px + (100% - ${isCompact ? 0 : 118}px) * ${(nowMin - lo) / span})` }}><em>now</em></div>}
        </div>
      </div>
      {!isCompact && (
        <div className="tl-detail">
          {picked ? (
            <>
              <div><span className="chip-dot" style={{ background: CATS[catOf(picked)].color }} /><strong>{picked.title}</strong>
                <span className="muted"> · {fmtTime(picked.start)}–{fmtTime(picked.end)} · {fmtDur(dur(picked))} · {CATS[catOf(picked)].label}{picked.fixed ? ' · fixed anchor' : ''}</span></div>
              <div className="tl-actions">
                <button type="button" className="btn sm primary" onClick={() => toggleDone(picked.id)}><Check size={13} />{isDone(picked) ? 'Mark not done' : 'Mark done'}</button>
                <button type="button" className="btn sm secondary" onClick={() => { setTranscript(`Postpone ${picked.title} by 1 day`); navigateTo('coach'); }}><Mic size={13} />Move with voice</button>
              </div>
            </>
          ) : <span className="muted small">Tap a block to see details, mark it done or move it by voice.</span>}
        </div>
      )}
      <div className="tl-legend">{Object.entries(CATS).filter(([k]) => todays.some((i) => catOf(i) === k)).map(([k, v]) => <span key={k}><i style={{ background: v.color }} />{v.label}</span>)}</div>
    </div>
  );
}
