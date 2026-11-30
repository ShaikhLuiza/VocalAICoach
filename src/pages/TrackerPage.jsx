import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Card } from '../components/common/Card';
import { ViewToggle } from '../components/common/ViewToggle';
import { CATS, catOf, MOODS, GOALS, emptyDay, todayKey } from '../lib/life';
import { Droplets, Moon, Footprints, Brain, Plus, Minus, Timer, Flame, Check, PlusCircle } from 'lucide-react';
import { calculateHabitStreak } from '../services/analytics';

const pct = (v, g) => Math.min(100, Math.round((v / g) * 100));

function Ring({ value, size = 54, color = 'var(--accent)', children }) {
  const r = (size - 8) / 2, c = 2 * Math.PI * r;
  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        <circle cx={size / 2} cy={size / 2} r={r} className="ring-bg" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          className="ring-fg"
          style={{ stroke: color, strokeDasharray: c, strokeDashoffset: c * (1 - value / 100) }}
        />
      </svg>
      <span>{children}</span>
    </div>
  );
}

export function TrackerPage() {
  const {
    day,
    updateDay,
    schedule,
    viewMode,
    startTimer,
    stopTimer,
    timer,
    habits,
    habitLogs,
    toggleHabit,
    addCustomHabit
  } = useApp();

  const [newHabitName, setNewHabitName] = useState('');
  const [newHabitCat, setNewHabitCat] = useState('wellness');
  const [showAddHabit, setShowAddHabit] = useState(false);

  const compact = viewMode === 'compact';
  const today = todayKey();
  const todayHabitLog = habitLogs[today] || {};

  const metrics = [
    { k: 'water', label: 'Water', icon: Droplets, unit: `/${GOALS.water} glasses`, step: 1, color: '#38bdf8' },
    { k: 'sleep', label: 'Sleep', icon: Moon, unit: `/${GOALS.sleep} hours`, step: 0.5, color: '#a78bfa' },
    { k: 'steps', label: 'Steps', icon: Footprints, unit: `/${GOALS.steps}`, step: 1000, color: '#10b981' },
    { k: 'mindful', label: 'Mindful', icon: Brain, unit: `/${GOALS.mindful} min`, step: 5, color: '#f472b6' }
  ];

  // Past 7 Days Summary
  const week = Array.from({ length: 7 }, (_, i) => {
    const dt = new Date(Date.now() - (6 - i) * 864e5);
    const k = dt.toISOString().slice(0, 10);
    const hLog = habitLogs[k] || {};
    const habitCount = Object.values(hLog).filter(Boolean).length;
    return {
      k,
      label: dt.toLocaleDateString([], { weekday: 'short' }),
      habitCount,
      habitPct: habits.length > 0 ? Math.round((habitCount / habits.length) * 100) : 0
    };
  });

  const handleCreateHabit = (e) => {
    e.preventDefault();
    if (!newHabitName.trim()) return;
    addCustomHabit(newHabitName.trim(), newHabitCat);
    setNewHabitName('');
    setShowAddHabit(false);
  };

  return (
    <div className="page-view animate-fade-in">
      <div className="page-heading">
        <div>
          <h2 className="page-title">Life &amp; Habit Tracker</h2>
          <p className="muted">
            Track daily wellness habits, calculate streaks, and observe weekly consistency over time.
          </p>
        </div>
        <ViewToggle />
      </div>

      {/* Mood Check-In */}
      <Card>
        <div className="card-head">
          <h2>How are you feeling today?</h2>
          <span className="muted small">
            {new Date().toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'short' })}
          </span>
        </div>
        <div className="mood-row">
          {MOODS.map((m) => (
            <button
              key={m.id}
              type="button"
              className={`mood ${day.mood === m.id ? 'on' : ''}`}
              onClick={() => updateDay((d) => ({ ...d, mood: m.id }))}
              aria-pressed={day.mood === m.id}
            >
              <span>{m.emoji}</span>
              {!compact && <em>{m.label}</em>}
            </button>
          ))}
        </div>
      </Card>

      {/* Wellness Metric Grid */}
      <div className="metric-grid">
        {metrics.map((m) => {
          const I = m.icon;
          const v = day[m.k] || 0;
          return (
            <Card key={m.k} className="metric">
              <Ring value={pct(v, GOALS[m.k])} color={m.color}>
                <I size={15} />
              </Ring>
              <div className="metric-body">
                <span className="muted small">{m.label}</span>
                <strong>
                  {m.k === 'steps' ? v.toLocaleString() : v}
                  <small className="muted"> {m.unit}</small>
                </strong>
              </div>
              <div className="stepper">
                <button
                  type="button"
                  className="icon-only"
                  aria-label={`Less ${m.label}`}
                  onClick={() => updateDay((d) => ({ ...d, [m.k]: Math.max(0, +(d[m.k] - m.step).toFixed(1)) }))}
                >
                  <Minus size={13} />
                </button>
                <button
                  type="button"
                  className="icon-only plus"
                  aria-label={`More ${m.label}`}
                  onClick={() => updateDay((d) => ({ ...d, [m.k]: +(d[m.k] + m.step).toFixed(1) }))}
                >
                  <Plus size={13} />
                </button>
              </div>
              {!compact && m.k === 'water' && (
                <div className="cups">
                  {Array.from({ length: GOALS.water }, (_, i) => (
                    <i key={i} className={i < v ? 'full' : ''} />
                  ))}
                </div>
              )}
            </Card>
          );
        })}
      </div>

      <div className="two-col">
        {/* Habit Checklist & Streaks */}
        <Card>
          <div className="card-head">
            <div className="card-title-group">
              <Flame size={16} className="text-warn" />
              <h2>Daily Habits &amp; Streaks</h2>
            </div>
            <div className="card-actions-right">
              <span className="muted small">
                {Object.values(todayHabitLog).filter(Boolean).length} / {habits.length} checked
              </span>
              <button
                type="button"
                className="btn sm secondary"
                onClick={() => setShowAddHabit(!showAddHabit)}
              >
                <Plus size={13} /> <span>{showAddHabit ? 'Close' : 'Add Habit'}</span>
              </button>
            </div>
          </div>

          {showAddHabit && (
            <form onSubmit={handleCreateHabit} className="add-habit-inline mb-3">
              <input
                type="text"
                className="input-custom"
                value={newHabitName}
                onChange={(e) => setNewHabitName(e.target.value)}
                placeholder="Habit name (e.g. Read 20 mins)..."
                required
              />
              <select
                className="input-custom"
                value={newHabitCat}
                onChange={(e) => setNewHabitCat(e.target.value)}
              >
                <option value="wellness">Wellness</option>
                <option value="growth">Growth</option>
                <option value="focus">Focus</option>
                <option value="life">Life</option>
              </select>
              <button type="submit" className="btn sm primary">
                Save
              </button>
            </form>
          )}

          <ul className="habit-list">
            {habits.map((h) => {
              const on = !!todayHabitLog[h.id];
              const streak = calculateHabitStreak(habitLogs, h.id);
              const catObj = CATS[h.cat] || CATS.wellness;

              return (
                <li key={h.id}>
                  <button
                    type="button"
                    className={`habit ${on ? 'on' : ''}`}
                    style={{ '--c': catObj.color }}
                    onClick={() => toggleHabit(h.id)}
                    aria-pressed={on}
                  >
                    <span className="tick">{on && '✓'}</span>
                    <span>{h.label}</span>
                    {streak > 0 && (
                      <em className="streak" title={`${streak} consecutive days`}>
                        <Flame size={12} /> {streak}d
                      </em>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </Card>

        {/* 7-Day Consistency Summary */}
        <Card>
          <div className="card-head">
            <h2>Weekly Consistency History</h2>
            <span className="muted small">Last 7 days habit completion</span>
          </div>

          <div className="bars">
            {week.map((w) => (
              <div key={w.k} className="bar-col" title={`${w.habitCount} habits (${w.habitPct}%)`}>
                <i
                  style={{ height: `${Math.max(6, w.habitPct)}%` }}
                  className={w.k === today ? 'today' : ''}
                />
                <span>{w.label}</span>
              </div>
            ))}
          </div>

          <div className="mt-4 pt-3 border-t">
            <div className="card-head">
              <div className="card-title-group">
                <Timer size={16} className="text-accent" />
                <h3>Focus Timer</h3>
              </div>
              {timer && (
                <button type="button" className="btn sm secondary" onClick={stopTimer}>
                  Stop Timer
                </button>
              )}
            </div>
            <div className="chips-list">
              {[15, 25, 45].map((m) => (
                <button key={m} type="button" className="chip-btn" onClick={() => startTimer(m)}>
                  {m} min
                </button>
              ))}
            </div>
            <p className="muted small mt-2">
              {timer ? 'Timer running. Dock visible at bottom right.' : 'Or say: "Start 25 minute focus timer".'}
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}
