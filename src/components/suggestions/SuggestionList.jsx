import React from 'react';
import { useApp } from '../../context/AppContext';
import { SuggestionCard } from './SuggestionCard';
import { Lightbulb } from 'lucide-react';

export function SuggestionList({ suggestions = [] }) {
  const { viewMode } = useApp();
  if (!suggestions.length) return <div className="empty-state"><Lightbulb size={24} className="empty-icon" /><p>Your coach's ideas will show up here after a check-in.</p></div>;
  return <ul className={`suggestion-list ${viewMode === 'compact' ? 'sug-compact' : ''}`}>{suggestions.map((s, i) => <SuggestionCard key={i} suggestion={s} />)}</ul>;
}
