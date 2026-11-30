import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Card } from '../components/common/Card';
import { ViewToggle } from '../components/common/ViewToggle';
import { Timeline } from '../components/schedule/Timeline';
import { CategoryGroups } from '../components/schedule/CategoryGroups';
import { CATS, catOf } from '../lib/life';
import { CalendarClock, Layers, Plus, Sparkles, AlertCircle, Check, X, ShieldAlert } from 'lucide-react';
import { timeToMinutes } from '../services/scheduler';

export function SchedulePage() {
  const {
    schedule,
    addNewTask,
    triggerScheduleRecovery,
    pendingConfirmation,
    confirmPending,
    cancelConfirmation
  } = useApp();

  const [filter, setFilter] = useState('all');
  const [isAdding, setIsAdding] = useState(false);

  // New task form fields
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('focus');
  const [start, setStart] = useState('10:00');
  const [end, setEnd] = useState('11:00');
  const [priority, setPriority] = useState('medium');
  const [fixed, setFixed] = useState(false);
  const [formError, setFormError] = useState('');

  const later = schedule.filter((i) => (i.dayOffset || 0) > 0);
  const shown = filter === 'all' ? schedule : schedule.filter((i) => catOf(i) === filter);

  const handleCreateTask = (e) => {
    e.preventDefault();
    setFormError('');

    if (!title.trim()) {
      setFormError('Please enter a task title.');
      return;
    }

    if (timeToMinutes(start) >= timeToMinutes(end)) {
      setFormError('End time must be after start time.');
      return;
    }

    const res = addNewTask({
      title: title.trim(),
      category,
      start,
      end,
      priority,
      fixed,
      status: 'pending',
      dayOffset: 0
    });

    if (!res.success) {
      setFormError(res.error);
      return;
    }

    setTitle('');
    setIsAdding(false);
  };

  return (
    <div className="page-view animate-fade-in">
      <div className="page-heading">
        <div>
          <h2 className="page-title">Daily Planner</h2>
          <p className="muted">
            Personalized daily schedule coordinated with JavaScript rules. Overlaps are prevented and fixed commitments are protected.
          </p>
        </div>
        <div className="heading-actions">
          <button
            type="button"
            className="btn secondary"
            onClick={triggerScheduleRecovery}
            title="Scan for missed or overdue tasks and recover schedule"
          >
            <Sparkles size={15} className="text-accent" />
            <span>Recover Schedule</span>
          </button>
          <button
            type="button"
            className="btn primary"
            onClick={() => setIsAdding(!isAdding)}
          >
            <Plus size={15} />
            <span>{isAdding ? 'Cancel' : 'Add Task'}</span>
          </button>
          <ViewToggle />
        </div>
      </div>

      {/* Schedule Recovery / Confirmation Banner */}
      {pendingConfirmation && (
        <Card className="confirmation-banner animate-slide-up mb-3">
          <div className="confirmation-header">
            <div className="warning-badge">
              <ShieldAlert size={18} className="warning-icon" />
              <span>Schedule Adjustment Confirmation</span>
            </div>
            <h3>{pendingConfirmation.coachMessage}</h3>
          </div>

          <p className="muted small mt-1">
            The schedule recovery engine found alternative available slots while protecting your fixed commitments:
          </p>

          <ul className="consequences-list my-2">
            {pendingConfirmation.consequences?.map((c, i) => (
              <li key={i} className="consequence-item">
                <span className="bullet-dot" />
                <span>{c}</span>
              </li>
            ))}
          </ul>

          <div className="confirmation-actions mt-3">
            <button type="button" className="btn primary" onClick={confirmPending}>
              <Check size={15} /> Apply Recovered Slots
            </button>
            <button type="button" className="btn secondary" onClick={cancelConfirmation}>
              <X size={15} /> Keep Current Schedule
            </button>
          </div>
        </Card>
      )}

      {/* Add Task Form Modal / Expansion */}
      {isAdding && (
        <Card className="animate-slide-up mb-4">
          <div className="card-head">
            <div className="card-title-group">
              <Plus size={18} className="text-accent" />
              <h3>Add New Activity Block</h3>
            </div>
          </div>

          {formError && (
            <div className="auth-error mb-3" role="alert">
              <AlertCircle size={15} /> {formError}
            </div>
          )}

          <form onSubmit={handleCreateTask} className="task-form">
            <div className="form-group">
              <label>Activity Title</label>
              <input
                type="text"
                className="input-custom"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Design System Review"
                required
              />
            </div>

            <div className="two-col-grid">
              <div className="form-group">
                <label>Category</label>
                <select
                  className="input-custom"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  <option value="focus">Work &amp; Focus</option>
                  <option value="wellness">Health &amp; Wellness</option>
                  <option value="growth">Study &amp; Growth</option>
                  <option value="life">Family &amp; Life</option>
                  <option value="errands">Errands</option>
                </select>
              </div>

              <div className="form-group">
                <label>Priority</label>
                <select
                  className="input-custom"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                >
                  <option value="high">High Priority</option>
                  <option value="medium">Medium Priority</option>
                  <option value="low">Low Priority</option>
                </select>
              </div>
            </div>

            <div className="two-col-grid">
              <div className="form-group">
                <label>Start Time</label>
                <input
                  type="time"
                  className="input-custom"
                  value={start}
                  onChange={(e) => setStart(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>End Time</label>
                <input
                  type="time"
                  className="input-custom"
                  value={end}
                  onChange={(e) => setEnd(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group checkbox-row">
              <label className="toggle-item inline-flex">
                <input
                  type="checkbox"
                  checked={fixed}
                  onChange={(e) => setFixed(e.target.checked)}
                />
                <div>
                  <strong>Fixed Commitment Anchor</strong>
                  <p className="muted small">VocaLife will protect this time slot from being shifted automatically.</p>
                </div>
              </label>
            </div>

            <div className="btn-row">
              <button type="submit" className="btn primary">
                Add to Daily Plan
              </button>
              <button type="button" className="btn secondary" onClick={() => setIsAdding(false)}>
                Cancel
              </button>
            </div>
          </form>
        </Card>
      )}

      {/* Main Schedule Timeline */}
      <Card>
        <div className="card-head">
          <div className="card-title-group">
            <CalendarClock size={16} className="text-accent" />
            <h2>Day Timeline</h2>
          </div>
          <div className="chips-list">
            <button
              type="button"
              className={`chip-btn ${filter === 'all' ? 'active' : ''}`}
              onClick={() => setFilter('all')}
            >
              All ({schedule.length})
            </button>
            {Object.entries(CATS)
              .filter(([k]) => schedule.some((i) => catOf(i) === k))
              .map(([k, v]) => (
                <button
                  key={k}
                  type="button"
                  className={`chip-btn ${filter === k ? 'active' : ''}`}
                  onClick={() => setFilter(k)}
                >
                  {v.emoji} {v.label}
                </button>
              ))}
          </div>
        </div>
        <Timeline items={shown} />
      </Card>

      {/* Categorized View */}
      <Card>
        <div className="card-head">
          <div className="card-title-group">
            <Layers size={16} className="text-accent" />
            <h2>By Category Breakdown</h2>
          </div>
          <span className="muted small">
            {schedule.length} blocks
            {later.length ? ` · ${later.length} moved to later` : ''}
          </span>
        </div>
        <CategoryGroups items={shown} />
      </Card>
    </div>
  );
}
