import React from 'react';
import { useApp } from '../../context/AppContext';
import { Sparkles, Timer } from 'lucide-react';

export function SuggestionCard({ suggestion }) {
  const { viewMode } = useApp();
  if (viewMode === 'compact') {
    return <li className="sug-chip" title={suggestion.detail}><Sparkles size={12} />{suggestion.title}{suggestion.duration && <em>{suggestion.duration}</em>}</li>;
  }
  return (
    <li className="suggestion-card animate-fade-in">
      <div className="suggestion-header">
        <div className="suggestion-title-wrap"><Sparkles size={14} className="suggestion-icon" /><h4 className="suggestion-title">{suggestion.title}</h4></div>
        {suggestion.duration && <span className="suggestion-duration"><Timer size={12} className="inline-icon" />{suggestion.duration}</span>}
      </div>
      <p className="suggestion-detail">{suggestion.detail}</p>
    </li>
  );
}
