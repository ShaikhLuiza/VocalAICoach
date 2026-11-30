import React from 'react';
import { ScheduleItem } from './ScheduleItem';
import { CalendarX } from 'lucide-react';

export function ScheduleList({ items = [], limit }) {
  const list = limit ? items.slice(0, limit) : items;
  if (!list.length) return <div className="empty-state"><CalendarX size={26} className="empty-icon" /><p>No schedule items recorded for today.</p></div>;
  return <ul className="schedule-list">{list.map((i) => <ScheduleItem key={i.id} item={i} />)}</ul>;
}
