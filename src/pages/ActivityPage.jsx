import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Card } from '../components/common/Card';
import { ViewToggle } from '../components/common/ViewToggle';
import { History, Cpu, ShieldCheck, Activity as ActivityIcon, ChevronDown, Sparkles } from 'lucide-react';

export function ActivityPage() {
  const { history, viewMode } = useApp();
  const [open, setOpen] = useState(0); // expand first by default
  const compact = viewMode === 'compact';

  return (
    <div className="page-view animate-fade-in">
      <div className="page-heading">
        <div>
          <h2 className="page-title">Activity &amp; Coach Logs</h2>
          <p className="muted">
            Track every voice command, coaching exchange, generated suggestions, and schedule adjustment.
          </p>
        </div>
        <ViewToggle />
      </div>

      <Card>
        <div className="card-head">
          <div className="card-title-group">
            <History size={16} className="text-accent" />
            <h2>Voice &amp; Coaching History</h2>
          </div>
          <span className="muted small">{history.length} logged exchanges</span>
        </div>

        {!history.length ? (
          <div className="empty-state">
            <ActivityIcon size={32} className="empty-icon text-accent" />
            <h3>No recorded logs yet</h3>
            <p className="muted">Use the voice assistant dock or coach page to interact with VocaLife.</p>
          </div>
        ) : (
          <ul className="history-list">
            {history.map((e, idx) => {
              const t = e.timestamp
                ? new Date(e.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                : '';
              const dateStr = e.timestamp
                ? new Date(e.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' })
                : '';

              if (compact) {
                return (
                  <li key={idx} className="history-row">
                    <span className="font-mono muted">{t}</span>
                    <strong>“{e.transcript}”</strong>
                    <span className="muted hide-sm-text">{e.summary}</span>
                  </li>
                );
              }

              const isOpen = open === idx;
              return (
                <li key={idx} className="history-item">
                  <button
                    type="button"
                    className="hist-head"
                    onClick={() => setOpen(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                  >
                    <span>
                      <strong>“{e.transcript}”</strong>{' '}
                      <span className="muted font-mono small">
                        ({e.language || 'en-IN'}) {dateStr} {t}
                      </span>
                    </span>
                    <ChevronDown size={15} className={isOpen ? 'rot' : ''} />
                  </button>

                  <div className="history-summary muted small">{e.summary}</div>

                  {isOpen && e.suggestions?.length > 0 && (
                    <div className="mt-2 pt-2 border-t border-border">
                      <div className="flex items-center gap-1 text-accent small font-semibold mb-1">
                        <Sparkles size={13} /> Recommended Next Steps:
                      </div>
                      <ul className="mini-list">
                        {e.suggestions.map((s, i) => (
                          <li key={i}>
                            <strong>{s.title}</strong>{' '}
                            {s.duration && <em className="text-accent">({s.duration})</em>} —{' '}
                            <span className="muted">{s.detail}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {isOpen && e.consequences?.length > 0 && (
                    <ul className="mini-list text-warn">
                      {e.consequences.map((c, i) => (
                        <li key={i}>{c}</li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      <Card>
        <div className="card-head">
          <div className="card-title-group">
            <Cpu size={16} className="text-accent" />
            <h2>System &amp; Architecture Status</h2>
          </div>
        </div>
        <dl className="kv-list">
          <div className="kv-item">
            <dt>Local Voice Engine</dt>
            <dd className="status-pill active">
              <ShieldCheck size={13} /> Browser Native Web Speech API
            </dd>
          </div>
          <div className="kv-item">
            <dt>Rule-Based Coach Engine</dt>
            <dd className="status-pill active">
              <ShieldCheck size={13} /> Active (Zero-Key Mode)
            </dd>
          </div>
          <div className="kv-item">
            <dt>Data Privacy &amp; Storage</dt>
            <dd className="status-pill active">
              <ShieldCheck size={13} /> 100% Client-Side LocalStorage
            </dd>
          </div>
          <div className="kv-item">
            <dt>External Cloud AI Dependencies</dt>
            <dd className="status-pill active">
              <ShieldCheck size={13} /> None (Zero external APIs / No paid keys)
            </dd>
          </div>
        </dl>
      </Card>
    </div>
  );
}
