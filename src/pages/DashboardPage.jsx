import React from 'react';
import { useApp } from '../context/AppContext';
import { Card } from '../components/common/Card';
import { ViewToggle } from '../components/common/ViewToggle';
import { SuggestionList } from '../components/suggestions/SuggestionList';
import { Timeline } from '../components/schedule/Timeline';
import { ScheduleList } from '../components/schedule/ScheduleList';
import { CountUp, CoachScene } from '../components/fx/Effects';
import { CATS, catOf, MOODS } from '../lib/life';
import { calculateHabitStreak } from '../services/analytics';
import {
  Mic,
  ArrowRight,
  CheckCircle2,
  ListTodo,
  History,
  Sparkles,
  Flame,
  Target,
  BookOpen,
  FileText,
  AlertTriangle,
  Compass
} from 'lucide-react';

export function DashboardPage() {
  const {
    schedule,
    history,
    suggestions,
    coachMessage,
    navigateTo,
    user,
    profile,
    day,
    habits,
    habitLogs,
    goals,
    viewMode,
    triggerScheduleRecovery
  } = useApp();

  const todays = schedule.filter((i) => !i.dayOffset);
  const doneCount = todays.filter((i) => i.status === 'completed').length;
  const overdueCount = todays.filter((i) => i.status === 'pending').length;

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const mood = MOODS.find((m) => m.id === day.mood);

  // Highest habit streak
  const bestStreak = Math.max(0, ...habits.map((h) => calculateHabitStreak(habitLogs, h.id)));
  const compact = viewMode === 'compact';

  const stats = [
    { icon: ListTodo, label: 'Planned Tasks', v: todays.length },
    { icon: CheckCircle2, label: 'Completed', v: doneCount },
    { icon: Target, label: 'Active Goals', v: goals.length },
    { icon: Flame, label: 'Best Streak (days)', v: bestStreak },
    { icon: History, label: 'Voice / Coach Logs', v: history.length }
  ];

  return (
    <div className="page-view animate-fade-in">
      {/* Onboarding Callout Banner (if newly logged in) */}
      {!profile.onboardingCompleted && (
        <Card className="onboarding-callout-card mb-3">
          <div className="onboarding-callout-content">
            <Compass size={24} className="text-accent" />
            <div>
              <h3>Calibrate Your Personal Profile</h3>
              <p className="muted small">
                Complete the 4-step onboarding to customize your wake time, sleep schedule, and work anchors.
              </p>
            </div>
          </div>
          <button
            type="button"
            className="btn primary"
            onClick={() => navigateTo('onboarding')}
          >
            Start Calibration <ArrowRight size={14} />
          </button>
        </Card>
      )}

      {/* Welcome Banner */}
      <section className="welcome-card">
        <div className="welcome-text">
          <h2>
            {greeting}, {user?.name?.split(' ')[0] || profile.name?.split(' ')[0]} {mood ? mood.emoji : '👋'}
          </h2>
          <p className="muted">
            {doneCount} of {todays.length} tasks completed today. Zero-key local assistant is standing by.
          </p>

          <div className="hero-actions">
            <button type="button" onClick={() => navigateTo('coach')} className="btn primary">
              <Mic size={14} /> Talk to Coach
            </button>
            <button type="button" onClick={() => navigateTo('schedule')} className="btn secondary">
              Daily Planner
            </button>
            <button type="button" onClick={() => navigateTo('goals')} className="btn secondary">
              Goals
            </button>
            <button type="button" onClick={() => navigateTo('journal')} className="btn secondary">
              Journal
            </button>
            <button type="button" onClick={() => navigateTo('weekly-report')} className="btn secondary">
              Weekly Report
            </button>
            <ViewToggle />
          </div>
        </div>
        <CoachScene variant="walk" />
      </section>

      {/* Metric Counters Grid */}
      <section className={`summary-grid ${compact ? 'sg-compact' : ''}`}>
        {stats.map((s) => {
          const I = s.icon;
          return (
            <Card key={s.label} className="summary-card">
              <div className="summary-icon-wrap">
                <I size={16} />
              </div>
              <div>
                <span className="muted summary-label">{s.label}</span>
                <strong className="summary-count">
                  <CountUp value={Math.round(s.v)} />
                </strong>
              </div>
            </Card>
          );
        })}
      </section>

      {/* Today's Schedule Overview */}
      <Card>
        <div className="card-head">
          <div className="card-title-group">
            <ListTodo size={16} className="text-accent" />
            <h2>Today's Timeline</h2>
          </div>
          <button type="button" onClick={() => navigateTo('schedule')} className="text-link">
            Full Schedule Planner <ArrowRight size={13} />
          </button>
        </div>
        <Timeline items={schedule} compact={compact} />
      </Card>

      <div className="two-col">
        {/* Coach Advice */}
        <Card>
          <div className="card-head">
            <div className="card-title-group">
              <Sparkles size={16} className="text-accent" />
              <h2>Coach's Next Step</h2>
            </div>
            <button type="button" onClick={() => navigateTo('coach')} className="text-link">
              Talk It Through <ArrowRight size={13} />
            </button>
          </div>
          <p className="dashboard-coach-text">{coachMessage}</p>
          <SuggestionList suggestions={suggestions} />
        </Card>

        {/* Category Breakdown */}
        <Card>
          <div className="card-head">
            <h2>Time by Category</h2>
            <button type="button" onClick={() => navigateTo('tracker')} className="text-link">
              Life Tracker <ArrowRight size={13} />
            </button>
          </div>
          <div className="cat-bars">
            {Object.entries(CATS).map(([k, c]) => {
              const l = todays.filter((i) => catOf(i) === k);
              if (!l.length) return null;
              const d = l.filter((i) => i.status === 'completed').length;
              return (
                <div key={k} className="cat-bar" style={{ '--c': c.color }}>
                  <span>
                    {c.emoji} {c.label}
                  </span>
                  <span className="bar">
                    <i style={{ width: `${(d / l.length) * 100}%` }} />
                  </span>
                  <em>
                    {d}/{l.length}
                  </em>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Up Next Task List */}
      <Card>
        <div className="card-head">
          <h2>Pending &amp; Upcoming Activities</h2>
          <button type="button" onClick={() => navigateTo('schedule')} className="text-link">
            See All in Planner <ArrowRight size={13} />
          </button>
        </div>
        <ScheduleList
          items={todays.filter((i) => i.status !== 'completed' && i.status !== 'skipped')}
          limit={compact ? 6 : 4}
        />
      </Card>
    </div>
  );
}
