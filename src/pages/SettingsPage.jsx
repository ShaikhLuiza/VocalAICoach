import React, { useState } from 'react';
import { useApp, MODES } from '../context/AppContext';
import { Card } from '../components/common/Card';
import { User, Bell, Sliders, RefreshCw, Download, Upload, Trash2, Check, ShieldCheck } from 'lucide-react';
import { exportAllData, importAllData, clearAllVocaLifeData } from '../services/storage';

export function SettingsPage() {
  const {
    profile,
    saveProfile,
    preferences,
    updatePreferences,
    handleReset,
    mode,
    setMode,
    language,
    setLanguage,
    setStatusBanner
  } = useApp();

  // Profile Form
  const [name, setName] = useState(profile.name || '');
  const [occupation, setOccupation] = useState(profile.occupation || '');
  const [dailyRoutine, setDailyRoutine] = useState(profile.dailyRoutine || '');
  const [wakeUpTime, setWakeUpTime] = useState(profile.wakeUpTime || '07:00');
  const [sleepTime, setSleepTime] = useState(profile.sleepTime || '23:00');
  const [workStart, setWorkStart] = useState(profile.workStart || '09:30');
  const [workEnd, setWorkEnd] = useState(profile.workEnd || '17:30');
  const [profileSaved, setProfileSaved] = useState(false);

  // Preferences Form
  const [notificationsEnabled, setNotificationsEnabled] = useState(preferences.notificationsEnabled ?? true);
  const [morningBriefing, setMorningBriefing] = useState(preferences.morningBriefing ?? true);
  const [upcomingTasks, setUpcomingTasks] = useState(preferences.upcomingTasks ?? true);
  const [habitReminders, setHabitReminders] = useState(preferences.habitReminders ?? true);
  const [eveningReview, setEveningReview] = useState(preferences.eveningReview ?? true);
  const [quietHoursEnabled, setQuietHoursEnabled] = useState(preferences.quietHoursEnabled ?? true);
  const [quietHoursStart, setQuietHoursStart] = useState(preferences.quietHoursStart || '22:30');
  const [quietHoursEnd, setQuietHoursEnd] = useState(preferences.quietHoursEnd || '07:00');

  const handleSaveProfile = (e) => {
    e.preventDefault();
    saveProfile({
      name,
      occupation,
      dailyRoutine,
      wakeUpTime,
      sleepTime,
      workStart,
      workEnd
    }, true);
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 2500);
    setStatusBanner('Profile updated and schedule recalibrated.');
  };

  const handleSavePreferences = (e) => {
    e.preventDefault();
    updatePreferences({
      notificationsEnabled,
      morningBriefing,
      upcomingTasks,
      habitReminders,
      eveningReview,
      quietHoursEnabled,
      quietHoursStart,
      quietHoursEnd,
      language,
      themeMode: mode
    });
    setStatusBanner('Preferences saved.');
  };

  const handleExport = () => {
    const dataStr = exportAllData();
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vocalife-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusBanner('Backup exported successfully.');
  };

  const handleImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const ok = importAllData(event.target.result);
      if (ok) {
        setStatusBanner('Data imported successfully. Reloading state...');
        window.location.reload();
      } else {
        setStatusBanner('Failed to parse backup JSON.');
      }
    };
    reader.readAsText(file);
  };

  const handleClear = () => {
    if (window.confirm('Are you sure you want to reset all local VocaLife data? This action cannot be undone.')) {
      clearAllVocaLifeData();
      window.location.reload();
    }
  };

  return (
    <div className="page-view animate-fade-in settings-container">
      <div className="page-heading">
        <div>
          <h2 className="page-title">Personal Settings &amp; Preferences</h2>
          <p className="muted">Customize your daily rhythm, notifications, language, and data backups.</p>
        </div>
      </div>

      <div className="two-col">
        {/* Profile Card */}
        <Card>
          <div className="card-head">
            <div className="card-title-group">
              <User size={18} className="text-accent" />
              <h3>Personal Profile</h3>
            </div>
            {profileSaved && (
              <span className="status-pill active">
                <Check size={12} /> Saved
              </span>
            )}
          </div>

          <form onSubmit={handleSaveProfile} className="settings-form">
            <div className="form-group">
              <label>Full Name</label>
              <input
                type="text"
                className="input-custom"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Occupation</label>
              <input
                type="text"
                className="input-custom"
                value={occupation}
                onChange={(e) => setOccupation(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Daily Routine &amp; Notes</label>
              <textarea
                className="input-custom textarea-custom"
                rows={2}
                value={dailyRoutine}
                onChange={(e) => setDailyRoutine(e.target.value)}
              />
            </div>

            <div className="two-col-grid">
              <div className="form-group">
                <label>Wake-Up</label>
                <input
                  type="time"
                  className="input-custom"
                  value={wakeUpTime}
                  onChange={(e) => setWakeUpTime(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Sleep</label>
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
                <label>Work Start</label>
                <input
                  type="time"
                  className="input-custom"
                  value={workStart}
                  onChange={(e) => setWorkStart(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Work End</label>
                <input
                  type="time"
                  className="input-custom"
                  value={workEnd}
                  onChange={(e) => setWorkEnd(e.target.value)}
                />
              </div>
            </div>

            <button type="submit" className="btn primary w-full mt-2">
              Save Profile &amp; Recalibrate Schedule
            </button>
          </form>
        </Card>

        {/* Notifications & Quiet Hours Card */}
        <Card>
          <div className="card-head">
            <div className="card-title-group">
              <Bell size={18} className="text-accent" />
              <h3>Notification Preferences</h3>
            </div>
          </div>

          <form onSubmit={handleSavePreferences} className="settings-form">
            <div className="toggle-list">
              <label className="toggle-item">
                <div>
                  <strong>Enable Notifications</strong>
                  <p className="muted small">Browser alerts &amp; in-app toasts</p>
                </div>
                <input
                  type="checkbox"
                  checked={notificationsEnabled}
                  onChange={(e) => setNotificationsEnabled(e.target.checked)}
                />
              </label>

              <label className="toggle-item">
                <div>
                  <strong>Morning Briefing (08:00)</strong>
                  <p className="muted small">Daily kick-off notification</p>
                </div>
                <input
                  type="checkbox"
                  checked={morningBriefing}
                  onChange={(e) => setMorningBriefing(e.target.checked)}
                />
              </label>

              <label className="toggle-item">
                <div>
                  <strong>Upcoming Task Reminders</strong>
                  <p className="muted small">15 minutes before task starts</p>
                </div>
                <input
                  type="checkbox"
                  checked={upcomingTasks}
                  onChange={(e) => setUpcomingTasks(e.target.checked)}
                />
              </label>

              <label className="toggle-item">
                <div>
                  <strong>Habit Reminders</strong>
                  <p className="muted small">Gentle check-in at 18:00</p>
                </div>
                <input
                  type="checkbox"
                  checked={habitReminders}
                  onChange={(e) => setHabitReminders(e.target.checked)}
                />
              </label>

              <label className="toggle-item">
                <div>
                  <strong>Quiet Hours Protection</strong>
                  <p className="muted small">Mute all prompts during rest hours</p>
                </div>
                <input
                  type="checkbox"
                  checked={quietHoursEnabled}
                  onChange={(e) => setQuietHoursEnabled(e.target.checked)}
                />
              </label>
            </div>

            <div className="two-col-grid mt-3">
              <div className="form-group">
                <label>Quiet Hours Start</label>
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

            <button type="submit" className="btn secondary w-full mt-2">
              Update Preferences
            </button>
          </form>
        </Card>
      </div>

      {/* Local Data Management */}
      <Card>
        <div className="card-head">
          <div className="card-title-group">
            <Sliders size={18} className="text-accent" />
            <h3>Data Persistence &amp; Privacy (100% Client-Side)</h3>
          </div>
          <span className="status-pill active">
            <ShieldCheck size={13} /> Zero-Key Local Mode
          </span>
        </div>

        <p className="muted small mb-4">
          All your personal goals, daily schedules, habits, and journals are strictly persisted in your browser's localStorage. No external AI APIs, no paid services, zero cloud tracking.
        </p>

        <div className="data-action-buttons">
          <button type="button" className="btn secondary" onClick={handleExport}>
            <Download size={15} /> Export Backup (JSON)
          </button>

          <label className="btn secondary cursor-pointer">
            <Upload size={15} /> Import Backup (JSON)
            <input type="file" accept=".json" onChange={handleImport} className="sr-only" />
          </label>

          <button type="button" className="btn secondary text-warn" onClick={handleReset}>
            <RefreshCw size={15} /> Regenerate Schedule
          </button>

          <button type="button" className="btn secondary text-danger" onClick={handleClear}>
            <Trash2 size={15} /> Clear All Local Data
          </button>
        </div>
      </Card>
    </div>
  );
}
