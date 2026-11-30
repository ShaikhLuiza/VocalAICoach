import React from 'react';
import { useApp } from '../../context/AppContext';
import { Rows3, LayoutGrid } from 'lucide-react';

export function ViewToggle() {
  const { viewMode, setViewMode } = useApp();
  return (
    <div className="seg" role="group" aria-label="View style">
      <button type="button" className={viewMode === 'compact' ? 'on' : ''} aria-pressed={viewMode === 'compact'} onClick={() => setViewMode('compact')}><Rows3 size={13} />Compact</button>
      <button type="button" className={viewMode === 'interactive' ? 'on' : ''} aria-pressed={viewMode === 'interactive'} onClick={() => setViewMode('interactive')}><LayoutGrid size={13} />Interactive</button>
    </div>
  );
}
