import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { Target, Plus, Trash2, CheckCircle2, Circle, Calendar, Layers, Clock, Sparkles } from 'lucide-react';
import { CATS } from '../lib/life';

export function GoalsPage() {
  const { goals, addGoal, updateGoal, deleteGoal, toggleMilestone, addNewTask, navigateTo } = useApp();
  const [filter, setFilter] = useState('all');
  const [isCreating, setIsCreating] = useState(false);

  // New Goal Form
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('growth');
  const [targetDate, setTargetDate] = useState('');
  const [milestonesInput, setMilestonesInput] = useState('');

  const filteredGoals = filter === 'all' ? goals : goals.filter((g) => g.category === filter);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    const milestones = milestonesInput
      .split('\n')
      .map((m) => m.trim())
      .filter(Boolean)
      .map((text, idx) => ({ id: `m-${Date.now()}-${idx}`, text, completed: false }));

    addGoal({
      title: title.trim(),
      category,
      targetDate: targetDate || new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10),
      milestones: milestones.length ? milestones : [{ id: `m-${Date.now()}`, text: 'Initial milestone', completed: false }]
    });

    setTitle('');
    setMilestonesInput('');
    setTargetDate('');
    setIsCreating(false);
  };

  const scheduleGoalTask = (goal) => {
    addNewTask({
      title: `Goal Sprint: ${goal.title}`,
      category: goal.category,
      start: '16:00',
      end: '17:00',
      priority: 'high',
      fixed: false,
      status: 'pending',
      goalId: goal.id,
      note: 'Dedicated progress session scheduled from Goals.'
    });
    navigateTo('schedule');
  };

  return (
    <div className="page-view animate-fade-in">
      <div className="page-heading">
        <div>
          <h2 className="page-title">Goal Management</h2>
          <p className="muted">Set ambitious milestones, monitor progress, and turn aspirations into daily scheduled blocks.</p>
        </div>
        <button
          type="button"
          className="btn primary"
          onClick={() => setIsCreating(!isCreating)}
        >
          <Plus size={16} /> <span>{isCreating ? 'Cancel' : 'New Goal'}</span>
        </button>
      </div>

      {isCreating && (
        <Card className="animate-slide-up mb-4">
          <div className="card-head">
            <div className="card-title-group">
              <Sparkles size={18} className="text-accent" />
              <h3>Create a New Goal</h3>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="goal-form">
            <div className="form-group">
              <label>Goal Title</label>
              <input
                type="text"
                className="input-custom"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Master React 19 & System Architecture"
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
                  <option value="growth">Study &amp; Growth</option>
                  <option value="focus">Work &amp; Focus</option>
                  <option value="wellness">Health &amp; Wellness</option>
                  <option value="life">Family &amp; Life</option>
                  <option value="errands">Errands &amp; Finance</option>
                </select>
              </div>

              <div className="form-group">
                <label>Target Deadline</label>
                <input
                  type="date"
                  className="input-custom"
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label>Milestones (One per line)</label>
              <textarea
                className="input-custom textarea-custom"
                rows={3}
                value={milestonesInput}
                onChange={(e) => setMilestonesInput(e.target.value)}
                placeholder="Complete documentation study&#10;Build modular prototype&#10;Run benchmarks"
              />
            </div>

            <div className="btn-row">
              <button type="submit" className="btn primary">
                Save Goal
              </button>
              <button type="button" className="btn secondary" onClick={() => setIsCreating(false)}>
                Cancel
              </button>
            </div>
          </form>
        </Card>
      )}

      {/* Filter Chips */}
      <div className="chips-list mb-3">
        <button
          type="button"
          className={`chip-btn ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          All ({goals.length})
        </button>
        {Object.entries(CATS).map(([catKey, catVal]) => {
          const count = goals.filter((g) => g.category === catKey).length;
          if (count === 0 && filter !== catKey) return null;
          return (
            <button
              key={catKey}
              type="button"
              className={`chip-btn ${filter === catKey ? 'active' : ''}`}
              onClick={() => setFilter(catKey)}
            >
              {catVal.emoji} {catVal.label} ({count})
            </button>
          );
        })}
      </div>

      {filteredGoals.length === 0 ? (
        <Card>
          <div className="empty-state">
            <Target size={36} className="empty-icon text-accent" />
            <h3>No goals found in this view</h3>
            <p className="muted">Create your first goal to track progress and schedule practice blocks.</p>
            <button type="button" className="btn primary mt-2" onClick={() => setIsCreating(true)}>
              <Plus size={15} /> Add Goal
            </button>
          </div>
        </Card>
      ) : (
        <div className="goals-grid">
          {filteredGoals.map((goal) => {
            const cat = CATS[goal.category] || CATS.growth;
            const progress = goal.progress || 0;
            const completedCount = (goal.milestones || []).filter((m) => m.completed).length;
            const totalCount = (goal.milestones || []).length;

            return (
              <Card key={goal.id} className="goal-card">
                <div className="goal-card-header">
                  <div>
                    <span className="goal-cat-badge" style={{ color: cat.color }}>
                      {cat.emoji} {cat.label}
                    </span>
                    <h3 className="goal-title">{goal.title}</h3>
                  </div>
                  <button
                    type="button"
                    className="icon-only text-danger"
                    onClick={() => deleteGoal(goal.id)}
                    aria-label={`Delete ${goal.title}`}
                    title="Delete goal"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                <div className="goal-progress-section">
                  <div className="progress-label-row">
                    <span className="muted small">Progress</span>
                    <strong>{progress}%</strong>
                  </div>
                  <div className="progress-bar-bg">
                    <div
                      className="progress-bar-fill"
                      style={{ width: `${progress}%`, backgroundColor: cat.color }}
                    />
                  </div>
                </div>

                <div className="goal-meta-row">
                  <span className="muted small">
                    <Calendar size={13} className="inline-icon" /> Due: {goal.targetDate || 'Ongoing'}
                  </span>
                  <span className="muted small">
                    <Layers size={13} className="inline-icon" /> {completedCount} / {totalCount} Milestones
                  </span>
                </div>

                <div className="goal-milestones">
                  <div className="milestones-heading">Milestones:</div>
                  <ul className="milestone-list">
                    {(goal.milestones || []).map((m) => (
                      <li key={m.id} className="milestone-item">
                        <button
                          type="button"
                          className={`milestone-btn ${m.completed ? 'completed' : ''}`}
                          onClick={() => toggleMilestone(goal.id, m.id)}
                        >
                          {m.completed ? (
                            <CheckCircle2 size={15} className="text-ok" />
                          ) : (
                            <Circle size={15} className="muted" />
                          )}
                          <span className={m.completed ? 'line-through muted' : ''}>{m.text}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="goal-card-actions">
                  <button
                    type="button"
                    className="btn sm secondary w-full"
                    onClick={() => scheduleGoalTask(goal)}
                  >
                    <Clock size={13} />
                    <span>Schedule Practice Block</span>
                  </button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
