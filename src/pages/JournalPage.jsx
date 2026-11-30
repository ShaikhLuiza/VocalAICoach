import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Card } from '../components/common/Card';
import { BookOpen, Plus, Trash2, Calendar, Smile, Award, AlertCircle, Sparkles } from 'lucide-react';
import { MOODS, todayKey } from '../lib/life';

export function JournalPage() {
  const { journal, addJournalEntry, deleteJournalEntry, day, updateDay } = useApp();
  const [isWriting, setIsWriting] = useState(false);

  // Form State
  const [achievements, setAchievements] = useState('');
  const [challenges, setChallenges] = useState('');
  const [reflections, setReflections] = useState('');
  const [mood, setMood] = useState(day.mood || 'good');
  const [date, setDate] = useState(todayKey());

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!achievements.trim() && !challenges.trim() && !reflections.trim()) return;

    addJournalEntry({
      date,
      achievements: achievements.trim(),
      challenges: challenges.trim(),
      reflections: reflections.trim(),
      mood
    });

    if (mood) {
      updateDay((d) => ({ ...d, mood }));
    }

    setAchievements('');
    setChallenges('');
    setReflections('');
    setIsWriting(false);
  };

  return (
    <div className="page-view animate-fade-in">
      <div className="page-heading">
        <div>
          <h2 className="page-title">Daily Journal &amp; Reflections</h2>
          <p className="muted">Capture daily achievements, observe challenges without judgment, and lock in valuable takeaways.</p>
        </div>
        <button
          type="button"
          className="btn primary"
          onClick={() => setIsWriting(!isWriting)}
        >
          <Plus size={16} /> <span>{isWriting ? 'Close Form' : 'Write Entry'}</span>
        </button>
      </div>

      {isWriting && (
        <Card className="animate-slide-up mb-4">
          <div className="card-head">
            <div className="card-title-group">
              <Sparkles size={18} className="text-accent" />
              <h3>Record Today's Reflection</h3>
            </div>
            <span className="muted small">{new Date().toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' })}</span>
          </div>

          <form onSubmit={handleSubmit} className="journal-form">
            <div className="two-col-grid mb-3">
              <div className="form-group">
                <label>Entry Date</label>
                <input
                  type="date"
                  className="input-custom"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>How do you feel today?</label>
                <div className="mood-select-row">
                  {MOODS.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      className={`mood-pill ${mood === m.id ? 'active' : ''}`}
                      onClick={() => setMood(m.id)}
                    >
                      <span>{m.emoji}</span>
                      <small>{m.label}</small>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="form-group">
              <label>
                <Award size={14} className="inline-icon text-ok" />
                <strong>Daily Achievements &amp; Wins</strong> (What went well?)
              </label>
              <textarea
                className="input-custom textarea-custom"
                rows={2}
                value={achievements}
                onChange={(e) => setAchievements(e.target.value)}
                placeholder="Finished the deep work sprint, took a brisk morning walk, stayed focused..."
              />
            </div>

            <div className="form-group">
              <label>
                <AlertCircle size={14} className="inline-icon text-warn" />
                <strong>Challenges Faced</strong> (What caused friction?)
              </label>
              <textarea
                className="input-custom textarea-custom"
                rows={2}
                value={challenges}
                onChange={(e) => setChallenges(e.target.value)}
                placeholder="Felt an afternoon energy slump, got distracted by notifications..."
              />
            </div>

            <div className="form-group">
              <label>
                <BookOpen size={14} className="inline-icon text-accent" />
                <strong>Reflections &amp; Tomorrow's Focus</strong> (Takeaways)
              </label>
              <textarea
                className="input-custom textarea-custom"
                rows={2}
                value={reflections}
                onChange={(e) => setReflections(e.target.value)}
                placeholder="Going to bed 30 minutes earlier will protect my focus sprint tomorrow morning..."
              />
            </div>

            <div className="btn-row">
              <button type="submit" className="btn primary">
                Save Reflection
              </button>
              <button type="button" className="btn secondary" onClick={() => setIsWriting(false)}>
                Cancel
              </button>
            </div>
          </form>
        </Card>
      )}

      {journal.length === 0 ? (
        <Card>
          <div className="empty-state">
            <BookOpen size={36} className="empty-icon text-accent" />
            <h3>Your journal is fresh and clean</h3>
            <p className="muted">Take a moment every evening to reflect on small wins. Self-awareness builds consistency.</p>
            <button type="button" className="btn primary mt-2" onClick={() => setIsWriting(true)}>
              <Plus size={15} /> Write First Reflection
            </button>
          </div>
        </Card>
      ) : (
        <div className="journal-list">
          {journal.map((item) => {
            const moodObj = MOODS.find((m) => m.id === item.mood);
            return (
              <Card key={item.id} className="journal-entry-card">
                <div className="journal-entry-header">
                  <div className="entry-meta">
                    <Calendar size={14} className="inline-icon text-accent" />
                    <strong>{item.date}</strong>
                    {moodObj && (
                      <span className="journal-mood-tag">
                        {moodObj.emoji} {moodObj.label}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    className="icon-only text-danger"
                    onClick={() => deleteJournalEntry(item.id)}
                    aria-label="Delete journal entry"
                    title="Delete entry"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                <div className="journal-entry-body">
                  {item.achievements && (
                    <div className="journal-section">
                      <span className="journal-label text-ok">
                        <Award size={13} className="inline-icon" /> Wins &amp; Achievements
                      </span>
                      <p>{item.achievements}</p>
                    </div>
                  )}

                  {item.challenges && (
                    <div className="journal-section">
                      <span className="journal-label text-warn">
                        <AlertCircle size={13} className="inline-icon" /> Friction &amp; Challenges
                      </span>
                      <p>{item.challenges}</p>
                    </div>
                  )}

                  {item.reflections && (
                    <div className="journal-section">
                      <span className="journal-label text-accent">
                        <BookOpen size={13} className="inline-icon" /> Key Takeaway
                      </span>
                      <p>{item.reflections}</p>
                    </div>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
