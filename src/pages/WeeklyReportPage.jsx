import React from 'react';
import { useApp } from '../context/AppContext';
import { Card } from '../components/common/Card';
import { calculateWeeklyStats } from '../services/analytics';
import {
  FileText,
  CheckCircle2,
  AlertTriangle,
  Flame,
  Target,
  Sparkles,
  TrendingUp,
  Download,
  Calendar,
  Layers
} from 'lucide-react';

export function WeeklyReportPage() {
  const { schedule, taskHistory, habitLogs, habits, goals } = useApp();

  const report = calculateWeeklyStats({
    schedule,
    taskHistory,
    habitLogs,
    habits,
    goals
  });

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="page-view animate-fade-in weekly-report-container">
      <div className="page-heading">
        <div>
          <h2 className="page-title">Weekly Performance Report</h2>
          <p className="muted">Objective review derived from your recorded tasks, habit check-ins, and goal milestones.</p>
        </div>
        <button type="button" className="btn secondary" onClick={handlePrint}>
          <Download size={15} /> <span>Print / Export PDF</span>
        </button>
      </div>

      {/* Top Level Metric Cards */}
      <div className="summary-grid">
        <Card className="summary-card">
          <div className="summary-icon-wrap" style={{ background: 'rgba(52, 211, 153, 0.15)', color: 'var(--ok)' }}>
            <CheckCircle2 size={18} />
          </div>
          <div>
            <span className="muted summary-label">Task Completion</span>
            <strong className="summary-count">{report.taskCompletionRate}%</strong>
            <span className="small muted">{report.completedTasksCount} of {report.totalTasks} blocks</span>
          </div>
        </Card>

        <Card className="summary-card">
          <div className="summary-icon-wrap" style={{ background: 'rgba(251, 191, 36, 0.15)', color: 'var(--warn)' }}>
            <Flame size={18} />
          </div>
          <div>
            <span className="muted summary-label">Habit Adherence</span>
            <strong className="summary-count">{report.habitConsistencyRate}%</strong>
            <span className="small muted">7-day tracking rate</span>
          </div>
        </Card>

        <Card className="summary-card">
          <div className="summary-icon-wrap" style={{ background: 'rgba(56, 189, 248, 0.15)', color: 'var(--accent)' }}>
            <Target size={18} />
          </div>
          <div>
            <span className="muted summary-label">Goal Progress</span>
            <strong className="summary-count">{report.avgGoalProgress}%</strong>
            <span className="small muted">{goals.length} active objectives</span>
          </div>
        </Card>

        <Card className="summary-card">
          <div className="summary-icon-wrap" style={{ background: 'rgba(167, 139, 250, 0.15)', color: 'var(--accent2)' }}>
            <TrendingUp size={18} />
          </div>
          <div>
            <span className="muted summary-label">Schedule Health</span>
            <strong className="summary-count">
              {report.postponedTasksCount === 0 ? 'Optimal' : `${report.postponedTasksCount} Shifts`}
            </strong>
            <span className="small muted">Pushed blocks</span>
          </div>
        </Card>
      </div>

      {/* 7-Day Habit Consistency Visualizer */}
      <Card>
        <div className="card-head">
          <div className="card-title-group">
            <Calendar size={16} className="text-accent" />
            <h3>7-Day Habit Consistency</h3>
          </div>
          <span className="muted small">Daily check-in percentages</span>
        </div>

        <div className="weekly-bars-container">
          {report.dailyHabitScores.map((day) => (
            <div key={day.dateKey} className="weekly-bar-item">
              <div className="bar-track">
                <div
                  className="bar-fill"
                  style={{
                    height: `${Math.max(6, day.scorePct)}%`,
                    backgroundColor: day.scorePct >= 75 ? 'var(--ok)' : day.scorePct >= 40 ? 'var(--accent)' : 'var(--warn)'
                  }}
                  title={`${day.count} habits (${day.scorePct}%)`}
                />
              </div>
              <span className="bar-day-label">{day.dayLabel}</span>
              <span className="bar-pct-label">{day.scorePct}%</span>
            </div>
          ))}
        </div>
      </Card>

      <div className="two-col">
        {/* Achievements / Completed Blocks */}
        <Card>
          <div className="card-head">
            <div className="card-title-group">
              <CheckCircle2 size={16} className="text-ok" />
              <h3>Completed Achievements ({report.completedTasksCount})</h3>
            </div>
          </div>
          {report.completedTasksList.length === 0 ? (
            <p className="muted small">No completed tasks recorded yet this week.</p>
          ) : (
            <ul className="clean-list">
              {report.completedTasksList.map((t) => (
                <li key={t.id} className="clean-list-item">
                  <span className="dot-ok" />
                  <strong>{t.title}</strong>
                  <span className="muted small font-mono">({t.start} - {t.end})</span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* Incomplete / Postponed Review */}
        <Card>
          <div className="card-head">
            <div className="card-title-group">
              <AlertTriangle size={16} className="text-warn" />
              <h3>Incomplete &amp; Postponed Blocks ({report.incompleteTasksList.length})</h3>
            </div>
          </div>
          {report.incompleteTasksList.length === 0 ? (
            <div className="empty-state py-2">
              <CheckCircle2 size={24} className="text-ok" />
              <p className="text-ok font-semibold">Zero incomplete tasks! Outstanding execution.</p>
            </div>
          ) : (
            <ul className="clean-list">
              {report.incompleteTasksList.map((t) => (
                <li key={t.id} className="clean-list-item">
                  <span className="dot-warn" />
                  <span>{t.title}</span>
                  <span className="muted small font-mono">[{t.status}]</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      {/* Rule-Based Coaching Suggestions */}
      <Card>
        <div className="card-head">
          <div className="card-title-group">
            <Sparkles size={16} className="text-accent" />
            <h3>Actionable Suggestions for Next Week</h3>
          </div>
          <span className="muted small">Calibrated by rules engine</span>
        </div>

        <div className="suggestions-grid">
          {report.suggestions.map((sug, idx) => (
            <div key={idx} className={`report-suggestion-card sug-${sug.type}`}>
              <h4>{sug.title}</h4>
              <p className="muted">{sug.text}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
