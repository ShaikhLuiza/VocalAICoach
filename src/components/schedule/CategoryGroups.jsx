import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { CATS, catOf } from '../../lib/life';
import { ScheduleItem } from './ScheduleItem';
import { ChevronDown } from 'lucide-react';

export function CategoryGroups({ items, filter = 'all' }) {
  const { doneIds, viewMode } = useApp();
  const [closed, setClosed] = useState({});
  const isDone = (i) => i.status === 'completed' || doneIds.includes(i.id);
  const groups = Object.keys(CATS).map((k) => [k, items.filter((i) => catOf(i) === k)]).filter(([k, l]) => l.length && (filter === 'all' || filter === k));
  if (!groups.length) return <div className="empty-state"><p>Nothing in this category yet.</p></div>;
  return (
    <div className="cat-groups">
      {groups.map(([k, list]) => {
        const d = list.filter(isDone).length; const pct = Math.round((d / list.length) * 100); const shut = closed[k] && viewMode === 'interactive';
        return (
          <section className="cat-group" key={k} style={{ '--c': CATS[k].color }}>
            <button type="button" className="cat-head" onClick={() => setClosed({ ...closed, [k]: !closed[k] })} aria-expanded={!shut}>
              <span className="cat-emoji">{CATS[k].emoji}</span>
              <strong>{CATS[k].label}</strong>
              <span className="muted small">{d}/{list.length} done</span>
              <span className="bar"><i style={{ width: `${pct}%` }} /></span>
              {viewMode === 'interactive' && <ChevronDown size={15} className={shut ? '' : 'rot'} />}
            </button>
            {!shut && <ul className="schedule-list">{list.map((i) => <ScheduleItem key={i.id} item={i} />)}</ul>}
          </section>
        );
      })}
    </div>
  );
}
