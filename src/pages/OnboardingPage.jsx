import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Card } from '../components/common/Card';
import { Sparkles, Clock, CheckCircle2, Bell, Target, Compass, ArrowRight, ArrowLeft } from 'lucide-react';
import { NotificationManager } from '../services/notificationManager';

export function OnboardingPage() {
  const { profile, saveProfile, preferences, updatePreferences, navigateTo } = useApp();
  const [step, setStep] = useState(1);

  // Form states
  const [name, setName] = useState(profile.name || 'Luiza');
  const [occupation, setOccupation] = useState(profile.occupation || 'Software Engineer & Creator');
  const [dailyRoutine, setDailyRoutine] = useState(
    profile.dailyRoutine || 'Morning deep work, afternoon reviews, evening family time and reading.'
  );

  const [wakeUpTime, setWakeUpTime] = useState(profile.wakeUpTime || '07:00');
  const [sleepTime, setSleepTime] = useState(profile.sleepTime || '23:00');
  const [workStart, setWorkStart] = useState(profile.workStart || '09:30');
  const [workEnd, setWorkEnd] = useState(profile.workEnd || '17:30');

  const [selectedGoals, setSelectedGoals] = useState([
    'Learn a new skill / reading sprint',
    'Daily fitness & 8k steps'
  ]);
  const [customGoal, setCustomGoal] = useState('');

  const [notificationsEnabled, setNotificationsEnabled] = useState(preferences.notificationsEnabled ?? true);
  const [morningBriefing, setMorningBriefing] = useState(preferences.morningBriefing ?? true);
  const [upcomingTasks, setUpcomingTasks] = useState(preferences.upcomingTasks ?? true);
  const [habitReminders, setHabitReminders] = useState(preferences.habitReminders ?? true);
  const [eveningReview, setEveningReview] = useState(preferences.eveningReview ?? true);
  const [quietHoursStart, setQuietHoursStart] = useState(preferences.quietHoursStart || '22:30');
  const [quietHoursEnd, setQuietHoursEnd] = useState(preferences.quietHoursEnd || '07:00');

  const handleNext = () => setStep((s) => Math.min(4, s + 1));
  const handleBack = () => setStep((s) => Math.max(1, s - 1));

  const toggleGoalPreset = (g) => {
    setSelectedGoals((prev) =>
      prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g]
    );
  };

  const addCustomGoalItem = (e) => {
    e.preventDefault();
    if (customGoal.trim() && !selectedGoals.includes(customGoal.trim())) {
      setSelectedGoals([...selectedGoals, customGoal.trim()]);
      setCustomGoal('');
    }
  };

  const handleFinish = async () => {
    // Request notification permission if enabled
    if (notificationsEnabled) {
      await NotificationManager.requestPermission();
    }

    // Save profile and preferences
    saveProfile({
      name,
      occupation,
      dailyRoutine,
      wakeUpTime,
      sleepTime,
      workStart,
      workEnd
    }, true);

    updatePreferences({
      notificationsEnabled,
      morningBriefing,
      upcomingTasks,
      habitReminders,
      eveningReview,
      quietHoursEnabled: true,
      quietHoursStart,
      quietHoursEnd
    });

    navigateTo('dashboard');
  };

  return (
    <div className="page-view animate-fade-in onboarding-container">
      <div className="page-heading text-center">
        <div>
          <span className="badge-glow-pill">
            <Sparkles size={14} className="sparkle-icon" /> Step {step} of 4: Personalized Calibration
          </span>
          <h1 className="page-title">Welcome to VocaLife AI</h1>
          <p className="muted max-w-xl mx-auto">
            Design your ideal day. We will build a customized, zero-conflict schedule based on your rhythm.
          </p>
        </div>
      </div>

      <div className="onboarding-stepper">
        {['Personal Profile', 'Daily Rhythm', 'Goals & Focus', 'Notifications'].map((label, idx) => (
          <div key={label} className={`step-item ${step === idx + 1 ? 'active' : ''} ${step > idx + 1 ? 'completed' : ''}`}>
            <span className="step-circle">{step > idx + 1 ? '✓' : idx + 1}</span>
            <span className="step-label hide-sm">{label}</span>
          </div>
        ))}
      </div>

      <Card className="onboarding-card">
        {step === 1 && (
          <div className="step-panel animate-fade-in">
            <div className="panel-header">
              <Compass size={22} className="text-accent" />
              <div>
                <h2>Tell us about yourself</h2>
                <p className="muted">Your identity and daily commitments shape how your coach coordinates your day.</p>
              </div>
            </div>

            <div className="form-group">
              <label>Your Full Name</label>
              <input
                type="text"
                className="input-custom"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Aarav Sharma"
              />
            </div>

            <div className="form-group">
              <label>Your Occupation or Role</label>
              <input
                type="text"
                className="input-custom"
                value={occupation}
                onChange={(e) => setOccupation(e.target.value)}
                placeholder="e.g. Software Engineer, Student, Creative Director"
              />
            </div>

            <div className="form-group">
              <label>Typical Daily Routine / Lifestyle</label>
              <textarea
                className="input-custom textarea-custom"
                rows={3}
                value={dailyRoutine}
                onChange={(e) => setDailyRoutine(e.target.value)}
                placeholder="Briefly describe what a typical day looks like for you..."
              />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="step-panel animate-fade-in">
            <div className="panel-header">
              <Clock size={22} className="text-accent" />
              <div>
                <h2>Your Natural Rhythm &amp; Work Hours</h2>
                <p className="muted">We anchor your fixed commitments and find optimal pockets for focus and rest.</p>
              </div>
            </div>

            <div className="two-col-grid">
              <div className="form-group">
                <label>Wake-up Time</label>
                <input
                  type="time"
                  className="input-custom"
                  value={wakeUpTime}
                  onChange={(e) => setWakeUpTime(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Sleep / Wind-Down Time</label>
                <input
                  type="time"
                  className="input-custom"
                  value={sleepTime}
                  onChange={(e) => setSleepTime(e.target.value)}
                />
              </div>
            </div>

            <div className="two-col-grid">
              <div className="form-group">
                <label>Work / Study Start</label>
                <input
                  type="time"
                  className="input-custom"
                  value={workStart}
                  onChange={(e) => setWorkStart(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Work / Study End</label>
                <input
                  type="time"
                  className="input-custom"
                  value={workEnd}
                  onChange={(e) => setWorkEnd(e.target.value)}
                />
              </div>
            </div>

            <div className="info-banner">
              💡 VocaLife preserves your work window as a protected anchor and creates balanced breaks around it.
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="step-panel animate-fade-in">
            <div className="panel-header">
              <Target size={22} className="text-accent" />
              <div>
                <h2>Choose Your Key Goals</h2>
                <p className="muted">Pick from recommendations or add your own. We will schedule dedicated time blocks for each.</p>
              </div>
            </div>

            <div className="goal-presets-list">
              {[
                'Learn a new skill / reading sprint',
                'Daily fitness & 8k steps',
                'Deep work sprint on main project',
                'Mindful meditation & hydration',
                'Evenings reserved for family & downtime'
              ].map((preset) => {
                const isSelected = selectedGoals.includes(preset);
                return (
                  <button
                    key={preset}
                    type="button"
                    className={`preset-select-btn ${isSelected ? 'selected' : ''}`}
                    onClick={() => toggleGoalPreset(preset)}
                  >
                    <CheckCircle2 size={16} className={isSelected ? 'check-on' : 'check-off'} />
                    <span>{preset}</span>
                  </button>
                );
              })}
            </div>

            <form onSubmit={addCustomGoalItem} className="input-row mt-3">
              <input
                type="text"
                className="input-custom"
                value={customGoal}
                onChange={(e) => setCustomGoal(e.target.value)}
                placeholder="Or type a custom goal (e.g. Learn Guitar)..."
              />
              <button type="submit" className="btn secondary" disabled={!customGoal.trim()}>
                Add
              </button>
            </form>
          </div>
        )}

        {step === 4 && (
          <div className="step-panel animate-fade-in">
            <div className="panel-header">
              <Bell size={22} className="text-accent" />
              <div>
                <h2>Reminders &amp; Quiet Hours</h2>
                <p className="muted">Stay gently reminded without being overwhelmed. Full privacy, stored locally.</p>
              </div>
            </div>

            <div className="toggle-list">
              <label className="toggle-item">
                <div>
                  <strong>Enable Browser Notifications</strong>
                  <p className="muted small">Receive gentle desktop prompts for transitions</p>
                </div>
                <input
                  type="checkbox"
                  checked={notificationsEnabled}
                  onChange={(e) => setNotificationsEnabled(e.target.checked)}
                />
              </label>

              <label className="toggle-item">
                <div>
                  <strong>Morning Briefing (08:00 AM)</strong>
                  <p className="muted small">Quick overview of today's schedule</p>
                </div>
                <input
                  type="checkbox"
                  checked={morningBriefing}
                  onChange={(e) => setMorningBriefing(e.target.checked)}
                />
              </label>

              <label className="toggle-item">
                <div>
                  <strong>Upcoming Task Alerts (15 mins prior)</strong>
                  <p className="muted small">Helps smooth transitions into new focus blocks</p>
                </div>
                <input
                  type="checkbox"
                  checked={upcomingTasks}
                  onChange={(e) => setUpcomingTasks(e.target.checked)}
                />
              </label>

              <label className="toggle-item">
                <div>
                  <strong>Evening Review Reminder (09:00 PM)</strong>
                  <p className="muted small">Prompt to record wins and reflections in your Journal</p>
                </div>
                <input
                  type="checkbox"
                  checked={eveningReview}
                  onChange={(e) => setEveningReview(e.target.checked)}
                />
              </label>
            </div>

            <div className="two-col-grid mt-4">
              <div className="form-group">
                <label>Quiet Hours Start (No alerts)</label>
                <input
                  type="time"
                  className="input-custom"
                  value={quietHoursStart}
                  onChange={(e) => setQuietHoursStart(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Quiet Hours End</label>
                <input
                  type="time"
                  className="input-custom"
                  value={quietHoursEnd}
                  onChange={(e) => setQuietHoursEnd(e.target.value)}
                />
              </div>
            </div>
          </div>
        )}

        <div className="onboarding-actions">
          {step > 1 && (
            <button type="button" className="btn secondary" onClick={handleBack}>
              <ArrowLeft size={16} /> Back
            </button>
          )}

          {step < 4 ? (
            <button type="button" className="btn primary" onClick={handleNext}>
              Continue <ArrowRight size={16} />
            </button>
          ) : (
            <button type="button" className="btn primary" onClick={handleFinish}>
              Generate My Day Plan <Sparkles size={16} />
            </button>
          )}
        </div>
      </Card>
    </div>
  );
}
