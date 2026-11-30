import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Badge } from '../common/Badge';
import { CATS, catOf, fmtTime, dur, fmtDur } from '../../lib/life';
import { Clock, Check, Mic, Lock, MoreHorizontal, ArrowRightCircle, SkipForward, RotateCcw } from 'lucide-react';

export function ScheduleItem({ item }) {
  const { viewMode, setTaskStatus, navigateTo, setTranscript } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);

  const status = item.status || 'pending';
  const isDone = status === 'completed';
  const isSkipped = status === 'skipped';
  const isPostponed = status === 'postponed' || (item.dayOffset || 0) > 0;
  const isPending = status === 'pending';

  const cat = CATS[catOf(item)] || CATS.other;
  const dayOffset = item.dayOffset || 0;
  const dayLabel = dayOffset === 1 ? 'Tomorrow · ' : dayOffset > 1 ? `In ${dayOffset} days · ` : '';

  const getBadgeVariant = () => {
    if (isDone) return 'fixed';
    if (isSkipped) return 'high';
    if (isPostponed) return 'deferred';
    if (item.fixed) return 'fixed';
    return item.priority || 'default';
  };

  const getStatusLabel = () => {
    if (isDone) return 'Completed';
    if (isSkipped) return 'Skipped';
    if (isPostponed) return 'Postponed';
    if (item.fixed) return 'Fixed Anchor';
    return item.priority ? `${item.priority.charAt(0).toUpperCase() + item.priority.slice(1)} Priority` : 'Pending';
  };

  if (viewMode === 'compact') {
    return (
      <li
        className={`slot-row ${isDone ? 'is-done' : ''} ${isSkipped ? 'is-skipped' : ''} ${isPostponed ? 'is-postponed' : ''}`}
        style={{ '--c': cat.color }}
      >
        <button
          type="button"
          className="tick"
          onClick={() => setTaskStatus(item.id, isDone ? 'pending' : 'completed')}
          aria-label={isDone ? 'Mark pending' : 'Mark done'}
        >
          {isDone && <Check size={11} />}
        </button>
        <span className="slot-time">
          {dayLabel}
          {item.start}–{item.end}
        </span>
        <span className={`slot-title ${isDone ? 'line-through muted' : ''}`}>{item.title}</span>
        {item.fixed && <Lock size={11} className="muted" title="Fixed Commitment" />}
        <span className="cat-tag">{cat.emoji}</span>
      </li>
    );
  }

  return (
    <li
      className={`slot-item ${item.fixed ? 'fixed-anchor' : ''} ${isPostponed ? 'deferred-slot' : ''} ${isDone ? 'is-done' : ''} ${isSkipped ? 'is-skipped' : ''} ${menuOpen ? 'has-open-menu' : ''}`}
      style={{ '--c': cat.color }}
    >
      <div className="slot-details">
        <div className="slot-time">
          <Clock size={12} className="inline-icon" />
          {dayLabel}
          {fmtTime(item.start)} – {fmtTime(item.end)} · {fmtDur(dur(item))}
          {item.completedAt && (
            <span className="text-ok small font-mono ml-2">
              (Done at {new Date(item.completedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})
            </span>
          )}
        </div>
        <div className={`slot-title ${isDone ? 'line-through opacity-75' : ''}`}>
          {item.title}
        </div>
        <div className="slot-meta">
          {cat.emoji} {cat.label}
          {item.note ? ` · ${item.note}` : ''}
        </div>
      </div>

      <div className="slot-side">
        <div className="slot-badge-group">
          <Badge variant={getBadgeVariant()}>{getStatusLabel()}</Badge>
        </div>

        <div className="slot-actions">
          {/* Main quick toggle: Done / Undo */}
          <button
            type="button"
            className={`btn sm ${isDone ? 'secondary' : 'primary'}`}
            onClick={() => setTaskStatus(item.id, isDone ? 'pending' : 'completed')}
          >
            <Check size={12} />
            <span>{isDone ? 'Completed' : 'Mark Done'}</span>
          </button>

          {/* Voice Coach helper shortcut */}
          <button
            type="button"
            className="btn sm secondary"
            title="Move with voice"
            onClick={() => {
              setTranscript(`Reschedule ${item.title} to `);
              navigateTo('coach');
            }}
          >
            <Mic size={12} />
          </button>

          {/* Additional Status Menu */}
          <div className="status-dropdown-wrap">
            <button
              type="button"
              className="icon-only"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Change status"
              title="More actions"
            >
              <MoreHorizontal size={15} />
            </button>

            {menuOpen && (
              <>
                <div
                  style={{ position: 'fixed', inset: 0, zIndex: 999 }}
                  onClick={() => setMenuOpen(false)}
                />
                <div className="status-menu animate-slide-up" role="menu">
                <button
                  type="button"
                  className="status-menu-item"
                  onClick={() => {
                    setTaskStatus(item.id, 'completed');
                    setMenuOpen(false);
                  }}
                >
                  <Check size={13} className="text-ok" /> Mark Completed
                </button>
                <button
                  type="button"
                  className="status-menu-item"
                  onClick={() => {
                    setTaskStatus(item.id, 'pending');
                    setMenuOpen(false);
                  }}
                >
                  <RotateCcw size={13} className="text-accent" /> Mark Pending
                </button>
                <button
                  type="button"
                  className="status-menu-item"
                  onClick={() => {
                    setTaskStatus(item.id, 'postponed');
                    setMenuOpen(false);
                  }}
                >
                  <ArrowRightCircle size={13} className="text-warn" /> Postpone to Tomorrow
                </button>
                <button
                  type="button"
                  className="status-menu-item"
                  onClick={() => {
                    setTaskStatus(item.id, 'skipped');
                    setMenuOpen(false);
                  }}
                >
                  <SkipForward size={13} className="text-danger" /> Skip Activity
                </button>
              </div>
            </>
          )}
          </div>
        </div>
      </div>
    </li>
  );
}
