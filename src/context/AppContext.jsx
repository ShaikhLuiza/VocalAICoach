import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import {
  STORAGE_KEYS,
  DEFAULT_PROFILE,
  DEFAULT_PREFERENCES,
  DEFAULT_GOALS,
  DEFAULT_HABITS,
  DEFAULT_SCHEDULE,
  DEFAULT_JOURNAL,
  safeRead,
  safeWrite,
  clearAllVocaLifeData,
  exportAllData,
  importAllData
} from '../services/storage';
import {
  generateScheduleFromProfile,
  recoverSchedule,
  applyRecoveryProposals,
  safelyAddTask,
  formatTime12,
  timeToMinutes
} from '../services/scheduler';
import {
  SpeechRecognition,
  speakText,
  parseVoiceIntent
} from '../services/voiceAssistant';
import { NotificationManager } from '../services/notificationManager';
import { DEMO_USER, todayKey, emptyDay } from '../lib/life';

const AppContext = createContext();

export const MODES = ['aurora', 'sunrise', 'midnight', 'forest', 'focus'];

export function AppProvider({ children }) {
  // ---- 1. User & Auth State ----
  const [user, setUser] = useState(() => {
    const saved = safeRead(STORAGE_KEYS.SESSION, null);
    return saved === DEMO_USER.id ? DEMO_USER : null;
  });
  const [authError, setAuthError] = useState('');
  const [activeView, setActiveView] = useState('home');

  // ---- 2. Profile & Preferences State ----
  const [profile, setProfile] = useState(() => safeRead(STORAGE_KEYS.PROFILE, DEFAULT_PROFILE));
  const [preferences, setPreferences] = useState(() => safeRead(STORAGE_KEYS.PREFERENCES, DEFAULT_PREFERENCES));
  const [mode, setModeState] = useState(() => preferences.themeMode || 'aurora');
  const [language, setLanguage] = useState(() => preferences.language || 'en-IN');

  // ---- 3. Core Life & Schedule State ----
  const [schedule, setSchedule] = useState(() => safeRead(STORAGE_KEYS.SCHEDULE, DEFAULT_SCHEDULE));
  const [taskHistory, setTaskHistory] = useState(() => safeRead(STORAGE_KEYS.TASK_HISTORY, []));
  const [goals, setGoals] = useState(() => safeRead(STORAGE_KEYS.GOALS, DEFAULT_GOALS));
  const [habits, setHabits] = useState(() => safeRead(STORAGE_KEYS.HABITS, DEFAULT_HABITS));
  const [habitLogs, setHabitLogs] = useState(() => safeRead(STORAGE_KEYS.HABIT_LOGS, {}));
  const [journal, setJournal] = useState(() => safeRead(STORAGE_KEYS.JOURNAL, DEFAULT_JOURNAL));
  const [activityLog, setActivityLog] = useState(() => safeRead(STORAGE_KEYS.ACTIVITY_LOG, []));

  // Legacy Tracker Compatibility
  const [tracker, setTracker] = useState(() => safeRead(STORAGE_KEYS.TRACKER_LEGACY, {}));
  const [timer, setTimer] = useState(null);
  const [viewMode, setViewMode] = useState('interactive');

  // ---- 4. Assistant & Coaching State ----
  const [coachMessage, setCoachMessage] = useState(() => {
    const logs = safeRead(STORAGE_KEYS.ACTIVITY_LOG, []);
    return logs[0]?.coachMessage || logs[0]?.summary || 'Share how your day is going, and we will find a manageable next step.';
  });
  const [suggestions, setSuggestions] = useState(() => {
    const logs = safeRead(STORAGE_KEYS.ACTIVITY_LOG, []);
    return logs[0]?.suggestions && logs[0].suggestions.length > 0
      ? logs[0].suggestions
      : [
          {
            title: 'Choose one must-do',
            detail: 'Pick the single most critical task and give it 15 focused minutes.',
            duration: '15 min',
            category: 'focus'
          },
          {
            title: 'Take a 5-minute breather',
            detail: 'Step away from screens, drink a glass of water and stretch.',
            duration: '5 min',
            category: 'wellness'
          }
        ];
  });
  const [transcript, setTranscript] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [loading, setLoading] = useState(false);
  const [statusBanner, setStatusBanner] = useState('Ready when you are. Speak or type your thoughts.');
  const [pendingConfirmation, setPendingConfirmation] = useState(null);
  const [recoveryProposals, setRecoveryProposals] = useState(null);
  const [toasts, setToasts] = useState([]);

  // ---- Refs ----
  const recognitionRef = useRef(null);
  const notifManagerRef = useRef(null);

  // ---- Hydration & Mode Effect ----
  useEffect(() => {
    document.documentElement.setAttribute('data-mode', mode);
    setPreferences((prev) => {
      const updated = { ...prev, themeMode: mode };
      safeWrite(STORAGE_KEYS.PREFERENCES, updated);
      return updated;
    });
  }, [mode]);

  // ---- URL Hash Navigation Sync ----
  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash.replace('#', '');
      const validViews = [
        'home', 'auth', 'onboarding', 'dashboard', 'schedule', 'goals',
        'tracker', 'journal', 'weekly-report', 'coach', 'history', 'settings'
      ];
      if (validViews.includes(hash)) {
        setActiveView(hash);
      }
    };
    window.addEventListener('hashchange', handleHash);
    handleHash();
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);

  const navigateTo = (view) => {
    setActiveView(view);
    window.location.hash = view;
  };

  // ---- Setup Notification Manager ----
  useEffect(() => {
    const mgr = new NotificationManager(
      () => preferences,
      (toast) => {
        setToasts((prev) => [toast, ...prev.slice(0, 4)]);
      }
    );
    notifManagerRef.current = mgr;

    // Check notifications periodically every 45s
    const interval = setInterval(() => {
      const today = todayKey();
      const dayHabits = habitLogs[today] || {};
      mgr.checkPeriodic(schedule, habits, dayHabits);
    }, 45000);

    return () => clearInterval(interval);
  }, [preferences, schedule, habits, habitLogs]);

  // ---- LocalStorage Sync Effects ----
  useEffect(() => { safeWrite(STORAGE_KEYS.PROFILE, profile); }, [profile]);
  useEffect(() => { safeWrite(STORAGE_KEYS.PREFERENCES, preferences); }, [preferences]);
  useEffect(() => { safeWrite(STORAGE_KEYS.GOALS, goals); }, [goals]);
  useEffect(() => { safeWrite(STORAGE_KEYS.HABITS, habits); }, [habits]);
  useEffect(() => { safeWrite(STORAGE_KEYS.HABIT_LOGS, habitLogs); }, [habitLogs]);
  useEffect(() => { safeWrite(STORAGE_KEYS.SCHEDULE, schedule); }, [schedule]);
  useEffect(() => { safeWrite(STORAGE_KEYS.TASK_HISTORY, taskHistory); }, [taskHistory]);
  useEffect(() => { safeWrite(STORAGE_KEYS.JOURNAL, journal); }, [journal]);
  useEffect(() => { safeWrite(STORAGE_KEYS.ACTIVITY_LOG, activityLog); }, [activityLog]);
  useEffect(() => { safeWrite(STORAGE_KEYS.TRACKER_LEGACY, tracker); }, [tracker]);

  // ---- Auth Handlers ----
  const login = (email, password) => {
    if (email.trim().toLowerCase() !== DEMO_USER.email.toLowerCase() || password !== DEMO_USER.password) {
      setAuthError('Email or password is not right.');
      return false;
    }
    safeWrite(STORAGE_KEYS.SESSION, DEMO_USER.id);
    setUser(DEMO_USER);
    setAuthError('');
    if (!profile.onboardingCompleted) {
      navigateTo('onboarding');
    } else {
      navigateTo('dashboard');
    }
    return true;
  };

  const logout = () => {
    safeWrite(STORAGE_KEYS.SESSION, null);
    setUser(null);
    navigateTo('home');
  };

  // ---- Profile & Onboarding Handlers ----
  const saveProfile = (newProfile, autoGenerate = true) => {
    const updated = { ...profile, ...newProfile, onboardingCompleted: true };
    setProfile(updated);
    safeWrite(STORAGE_KEYS.PROFILE, updated);

    // If user's name updated, sync demo user state as well
    if (newProfile.name && user) {
      setUser((prev) => ({ ...prev, name: newProfile.name }));
    }

    if (autoGenerate) {
      const generated = generateScheduleFromProfile(updated, goals, habits);
      setSchedule(generated);
      safeWrite(STORAGE_KEYS.SCHEDULE, generated);
      logActivity('Profile rhythm updated.', 'Daily planner automatically recalibrated based on new hours.');
    }
  };

  const updatePreferences = (newPrefs) => {
    const updated = { ...preferences, ...newPrefs };
    setPreferences(updated);
    safeWrite(STORAGE_KEYS.PREFERENCES, updated);
  };

  // ---- Goal Handlers ----
  const addGoal = (goal) => {
    const newGoal = {
      ...goal,
      id: goal.id || `goal-${Date.now()}`,
      progress: goal.progress || 0,
      milestones: goal.milestones || [],
      createdAt: new Date().toISOString()
    };
    setGoals((prev) => [newGoal, ...prev]);
    logActivity(`Created goal: "${newGoal.title}"`, 'Goal created successfully.');
    return newGoal;
  };

  const updateGoal = (goalId, updates) => {
    setGoals((prev) =>
      prev.map((g) => (g.id === goalId ? { ...g, ...updates } : g))
    );
  };

  const deleteGoal = (goalId) => {
    setGoals((prev) => prev.filter((g) => g.id !== goalId));
  };

  const toggleMilestone = (goalId, milestoneId) => {
    setGoals((prev) =>
      prev.map((g) => {
        if (g.id !== goalId) return g;
        const newMilestones = g.milestones.map((m) =>
          m.id === milestoneId ? { ...m, completed: !m.completed } : m
        );
        const compCount = newMilestones.filter((m) => m.completed).length;
        const newProgress = Math.round((compCount / Math.max(1, newMilestones.length)) * 100);
        return { ...g, milestones: newMilestones, progress: newProgress };
      })
    );
  };

  // ---- Schedule & Task Handlers ----
  const setTaskStatus = (taskId, status) => {
    const nowISO = new Date().toISOString();
    setSchedule((prev) =>
      prev.map((item) => {
        if (item.id !== taskId) return item;
        return {
          ...item,
          status,
          completedAt: status === 'completed' ? nowISO : null
        };
      })
    );

    const target = schedule.find((i) => i.id === taskId);
    if (target) {
      setTaskHistory((prev) => [
        {
          taskId,
          title: target.title,
          category: target.category,
          status,
          timestamp: nowISO
        },
        ...prev.slice(0, 99)
      ]);
    }
  };

  const addNewTask = (taskData) => {
    const res = safelyAddTask(schedule, taskData);
    if (!res.success) {
      setStatusBanner(res.error);
      return res;
    }
    setSchedule(res.schedule);
    setStatusBanner(`Added "${taskData.title}" to schedule.`);
    logActivity(`Added task: ${taskData.title} at ${taskData.start}`, 'Task scheduled.');
    return res;
  };

  const deleteTask = (taskId) => {
    setSchedule((prev) => prev.filter((i) => i.id !== taskId));
  };

  const handleReset = () => {
    const generated = generateScheduleFromProfile(profile, goals, habits);
    setSchedule(generated);
    setRecoveryProposals(null);
    setPendingConfirmation(null);
    setStatusBanner('Schedule reset to daily baseline.');
    logActivity('Reset schedule to baseline.', 'Schedule reset.');
  };

  // ---- Schedule Recovery Logic ----
  const triggerScheduleRecovery = () => {
    const recoveryResult = recoverSchedule(schedule);
    if (!recoveryResult.recoveryNeeded) {
      setStatusBanner('Your schedule has no overdue tasks. You are all set!');
      return;
    }
    setRecoveryProposals(recoveryResult.proposals);
    setPendingConfirmation({
      type: 'schedule_recovery',
      coachMessage: recoveryResult.message,
      consequences: recoveryResult.proposals.map(
        (p) => `${p.title}: from ${p.originalStart} to proposed ${p.proposedStart}`
      ),
      proposals: recoveryResult.proposals
    });
  };

  const confirmPending = () => {
    if (!pendingConfirmation) return;
    if (pendingConfirmation.type === 'schedule_recovery' && pendingConfirmation.proposals) {
      const recovered = applyRecoveryProposals(schedule, pendingConfirmation.proposals);
      setSchedule(recovered);
      setRecoveryProposals(null);
      setStatusBanner('Schedule updated with recovered conflict-free slots.');
      speakText('Your schedule has been successfully adjusted with new open slots.', language);
      logActivity('Applied schedule recovery for missed tasks.', 'Schedule recovered.');
    } else if (pendingConfirmation.type === 'reschedule_fixed') {
      const { task, newTime } = pendingConfirmation;
      const startMins = timeToMinutes(newTime);
      const endMins = startMins + 60;
      const updated = schedule.map((item) =>
        item.id === task.id
          ? {
              ...item,
              start: newTime,
              end: `${String(Math.floor(endMins / 60)).padStart(2, '0')}:${String(endMins % 60).padStart(2, '0')}`
            }
          : item
      );
      setSchedule(updated);
      setStatusBanner(`Moved fixed commitment ${task.title} to ${formatTime12(newTime)}.`);
    }
    setPendingConfirmation(null);
  };

  const cancelConfirmation = () => {
    setPendingConfirmation(null);
    setRecoveryProposals(null);
    setStatusBanner('No changes made. Plan remains unchanged.');
  };

  // ---- Habit Handlers ----
  const toggleHabit = (habitId, dateStr = null) => {
    const targetDate = dateStr || todayKey();
    setHabitLogs((prev) => {
      const curDay = prev[targetDate] || {};
      const nextStatus = !curDay[habitId];
      return {
        ...prev,
        [targetDate]: {
          ...curDay,
          [habitId]: nextStatus
        }
      };
    });
  };

  const addCustomHabit = (label, cat = 'wellness') => {
    const newH = {
      id: `h-${Date.now()}`,
      label,
      cat
    };
    setHabits((prev) => [...prev, newH]);
  };

  // ---- Journal Handlers ----
  const addJournalEntry = (entry) => {
    const newEntry = {
      ...entry,
      id: entry.id || `j-${Date.now()}`,
      date: entry.date || todayKey(),
      createdAt: new Date().toISOString()
    };
    setJournal((prev) => [newEntry, ...prev]);
    logActivity('Wrote a reflection in daily journal.', 'Journal saved.');
    return newEntry;
  };

  const deleteJournalEntry = (id) => {
    setJournal((prev) => prev.filter((j) => j.id !== id));
  };

  // ---- Activity & Response Tracking Helper ----
  const logActivity = (transcript, summary, suggestions = [], consequences = []) => {
    const entry = {
      timestamp: new Date().toISOString(),
      transcript,
      summary,
      coachMessage: summary,
      suggestions: Array.isArray(suggestions) ? suggestions : [],
      consequences: Array.isArray(consequences) ? consequences : [],
      language
    };
    setActivityLog((prev) => [entry, ...prev.slice(0, 49)]);
  };

  // ---- Toast Handlers ----
  const dismissToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const snoozeToast = (id, mins = 10) => {
    if (notifManagerRef.current) {
      notifManagerRef.current.snooze(id, mins);
    }
    dismissToast(id);
    setStatusBanner(`Alert snoozed for ${mins} minutes.`);
  };

  // ---- Voice & Speech Handlers ----
  const toggleVoice = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }

    if (!SpeechRecognition) {
      setStatusBanner('Speech recognition is not supported in this browser. Please type your command.');
      return;
    }

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognitionRef.current = recognition;
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = language;

      recognition.onstart = () => {
        setIsListening(true);
        setStatusBanner(`Listening in ${language}... Speak your command or update.`);
      };

      recognition.onresult = (event) => {
        const spoken = event.results[0][0].transcript;
        setTranscript(spoken);
        runCommand(spoken, language);
      };

      recognition.onerror = (event) => {
        console.warn('Speech recognition notice:', event.error);
        setStatusBanner(`Voice notice: ${event.error}. You can also type below.`);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
    } catch (err) {
      console.error('Speech recognition start failed:', err);
      setIsListening(false);
    }
  };

  // ---- Unified Voice / Text Command Execution ----
  const runCommand = async (raw, explicitLang) => {
    const text = (raw || transcript).trim();
    if (!text) {
      setStatusBanner('Please speak or type a command.');
      return;
    }

    const currentLang = explicitLang || language;
    setLoading(true);

    try {
      const intent = parseVoiceIntent(text, {
        schedule,
        goals,
        habits,
        profile,
        language: currentLang
      });

      // 1. Profile Field Updates
      if (intent.type === 'UPDATE_PROFILE') {
        const updated = { ...profile, [intent.field]: intent.value };
        setProfile(updated);
        safeWrite(STORAGE_KEYS.PROFILE, updated);
        if (intent.field === 'name' && user) {
          setUser((prev) => ({ ...prev, name: intent.value }));
        }
        setStatusBanner(intent.reply);
        setCoachMessage(intent.reply);
        speakText(intent.reply, currentLang);
        logActivity(text, intent.reply);
      }
      // 2. Profile Rhythm Updates (Wake-up, Sleep, Work Start/End)
      else if (intent.type === 'UPDATE_PROFILE_RHYTHM') {
        const updated = { ...profile, [intent.field]: intent.value };
        saveProfile(updated, true);
        setStatusBanner(intent.reply);
        setCoachMessage(intent.reply);
        speakText(intent.reply, currentLang);
        logActivity(text, intent.reply);
      }
      // 3. Work Hours Update
      else if (intent.type === 'UPDATE_WORK_HOURS') {
        const updated = {
          ...profile,
          workStart: intent.workStart,
          workEnd: intent.workEnd
        };
        saveProfile(updated, true);
        setStatusBanner(intent.reply);
        setCoachMessage(intent.reply);
        speakText(intent.reply, currentLang);
        logActivity(text, intent.reply);
      }
      // 4. Navigation
      else if (intent.type === 'NAVIGATE') {
        navigateTo(intent.page);
        setStatusBanner(intent.reply);
        setCoachMessage(intent.reply);
        speakText(intent.reply, currentLang);
      }
      // 5. Check Schedule
      else if (intent.type === 'CHECK_SCHEDULE') {
        setStatusBanner(intent.reply);
        setCoachMessage(intent.reply);
        speakText(intent.reply, currentLang);
      }
      // 6. Schedule Recovery
      else if (intent.type === 'SCHEDULE_RECOVERY') {
        setStatusBanner(intent.reply);
        setCoachMessage(intent.reply);
        speakText(intent.reply, currentLang);
        triggerScheduleRecovery();
      }
      // 7. Complete Task
      else if (intent.type === 'COMPLETE_TASK') {
        setTaskStatus(intent.taskId, 'completed');
        setStatusBanner(intent.reply);
        setCoachMessage(intent.reply);
        speakText(intent.reply, currentLang);
        logActivity(text, intent.reply);
      }
      // 8. Set Task Status (Skip, Postpone)
      else if (intent.type === 'SET_TASK_STATUS') {
        setTaskStatus(intent.taskId, intent.status);
        setStatusBanner(intent.reply);
        setCoachMessage(intent.reply);
        speakText(intent.reply, currentLang);
        logActivity(text, intent.reply);
      }
      // 9. Add Task
      else if (intent.type === 'ADD_TASK') {
        const res = addNewTask(intent.task);
        if (res.success) {
          setStatusBanner(intent.reply);
          setCoachMessage(intent.reply);
          speakText(intent.reply, currentLang);
        }
      }
      // 10. Reschedule Task
      else if (intent.type === 'RESCHEDULE_TASK') {
        const dur = 45;
        const newStartMins = timeToMinutes(intent.newStart);
        const newEnd = `${String(Math.floor((newStartMins + dur) / 60)).padStart(2, '0')}:${String((newStartMins + dur) % 60).padStart(2, '0')}`;
        setSchedule((prev) =>
          prev.map((item) =>
            item.id === intent.taskId
              ? { ...item, start: intent.newStart, end: newEnd, status: 'pending' }
              : item
          )
        );
        setStatusBanner(intent.reply);
        setCoachMessage(intent.reply);
        speakText(intent.reply, currentLang);
        logActivity(text, intent.reply);
      }
      // 11. Confirmation Required
      else if (intent.type === 'CONFIRMATION_REQUIRED') {
        setPendingConfirmation({
          type: intent.action,
          task: intent.task,
          newTime: intent.newTime,
          coachMessage: intent.reply,
          consequences: intent.consequences
        });
        setStatusBanner('Confirmation required before adjusting fixed commitments.');
        speakText(intent.reply, currentLang);
      }
      // 12. Create Goal
      else if (intent.type === 'CREATE_GOAL') {
        addGoal({
          title: intent.title,
          category: 'focus',
          targetDate: new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10),
          progress: 0,
          milestones: [{ id: `m-${Date.now()}`, text: 'Initial milestone', completed: false }]
        });
        setStatusBanner(intent.reply);
        setCoachMessage(intent.reply);
        speakText(intent.reply, currentLang);
      }
      // 13. Health Metric: Water
      else if (intent.type === 'LOG_WATER') {
        updateDay((d) => ({ ...d, water: (d.water || 0) + (intent.count || 1) }));
        setStatusBanner(intent.reply);
        setCoachMessage(intent.reply);
        speakText(intent.reply, currentLang);
        logActivity(text, intent.reply);
      }
      // 14. Health Metric: Sleep
      else if (intent.type === 'LOG_SLEEP') {
        updateDay((d) => ({ ...d, sleep: intent.hours }));
        setStatusBanner(intent.reply);
        setCoachMessage(intent.reply);
        speakText(intent.reply, currentLang);
        logActivity(text, intent.reply);
      }
      // 15. Health Metric: Steps
      else if (intent.type === 'LOG_STEPS') {
        updateDay((d) => ({ ...d, steps: intent.steps }));
        setStatusBanner(intent.reply);
        setCoachMessage(intent.reply);
        speakText(intent.reply, currentLang);
        logActivity(text, intent.reply);
      }
      // 16. Health Metric: Mindful
      else if (intent.type === 'LOG_MINDFUL') {
        updateDay((d) => ({ ...d, mindful: (d.mindful || 0) + intent.minutes }));
        setStatusBanner(intent.reply);
        setCoachMessage(intent.reply);
        speakText(intent.reply, currentLang);
        logActivity(text, intent.reply);
      }
      // 17. Health Metric: Mood
      else if (intent.type === 'LOG_MOOD') {
        updateDay((d) => ({ ...d, mood: intent.mood }));
        setStatusBanner(intent.reply);
        setCoachMessage(intent.reply);
        speakText(intent.reply, currentLang);
        logActivity(text, intent.reply);
      }
      // 18. Toggle Habit
      else if (intent.type === 'TOGGLE_HABIT') {
        toggleHabit(intent.habitId);
        setStatusBanner(intent.reply);
        setCoachMessage(intent.reply);
        speakText(intent.reply, currentLang);
        logActivity(text, intent.reply);
      }
      // 19. Add Journal Entry
      else if (intent.type === 'ADD_JOURNAL_ENTRY') {
        addJournalEntry({
          achievements: intent.text,
          reflections: intent.text,
          challenges: '',
          mood: day.mood || 'good'
        });
        setStatusBanner(intent.reply);
        setCoachMessage(intent.reply);
        speakText(intent.reply, currentLang);
        logActivity(text, intent.reply);
      }
      // 20. Dynamic Empathetic Coach Advice (with full response & suggestion tracking)
      else {
        setStatusBanner(intent.reply);
        setCoachMessage(intent.reply);
        if (intent.suggestions && intent.suggestions.length > 0) {
          setSuggestions(intent.suggestions);
        }
        speakText(intent.reply, currentLang);
        logActivity(text, intent.reply, intent.suggestions || []);
      }
    } catch (err) {
      console.error('Command processing error:', err);
      setStatusBanner('Could not process that command. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Submit transcript alias
  const submitTranscript = (textToSubmit, explicitLang) => {
    return runCommand(textToSubmit, explicitLang);
  };

  // ---- Legacy Day Tracker Support ----
  const today = todayKey();
  const day = { ...emptyDay(), ...(tracker[today] || {}) };
  const updateDay = (fn) =>
    setTracker((t) => {
      const cur = { ...emptyDay(), ...(t[today] || {}) };
      return { ...t, [today]: fn(cur) };
    });

  const doneIds = schedule.filter((i) => i.status === 'completed').map((i) => i.id);
  const toggleDone = (id) => {
    const item = schedule.find((i) => i.id === id);
    if (!item) return;
    const nextStatus = item.status === 'completed' ? 'pending' : 'completed';
    setTaskStatus(id, nextStatus);
  };

  const startTimer = (mins = 25) => setTimer({ endsAt: Date.now() + mins * 60000, mins });
  const stopTimer = () => setTimer(null);
  const setMode = (m) => setModeState(m);

  return (
    <AppContext.Provider
      value={{
        // Auth & Navigation
        user,
        login,
        logout,
        authError,
        setAuthError,
        activeView,
        navigateTo,

        // Profile & Preferences
        profile,
        saveProfile,
        preferences,
        updatePreferences,
        mode,
        setMode,
        language,
        setLanguage,

        // Goals
        goals,
        addGoal,
        updateGoal,
        deleteGoal,
        toggleMilestone,

        // Schedule & Tasks
        schedule,
        setSchedule,
        addNewTask,
        deleteTask,
        setTaskStatus,
        taskHistory,
        handleReset,
        triggerScheduleRecovery,
        recoveryProposals,

        // Habits
        habits,
        habitLogs,
        toggleHabit,
        addCustomHabit,

        // Journal
        journal,
        addJournalEntry,
        deleteJournalEntry,

        // Activity & History
        history: activityLog,
        logActivity,

        // Coach & Voice
        coachMessage,
        setCoachMessage,
        suggestions,
        transcript,
        setTranscript,
        isListening,
        toggleVoice,
        submitTranscript,
        runCommand,
        statusBanner,
        setStatusBanner,
        loading,
        pendingConfirmation,
        confirmPending,
        cancelConfirmation,

        // Toasts & Notifications
        toasts,
        dismissToast,
        snoozeToast,

        // Legacy & Tracker
        viewMode,
        setViewMode,
        tracker,
        day,
        today,
        updateDay,
        doneIds,
        toggleDone,
        timer,
        startTimer,
        stopTimer,
        hydrated: true
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
