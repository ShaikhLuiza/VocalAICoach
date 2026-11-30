/**
 * Centralized Storage Utility for VocaLife AI
 * Handles localStorage persistence safely with defaults and validation.
 */

export const STORAGE_KEYS = {
  PROFILE: 'vocalife_profile',
  PREFERENCES: 'vocalife_preferences',
  GOALS: 'vocalife_goals',
  SCHEDULE: 'vocalife_schedule',
  TASK_HISTORY: 'vocalife_task_history',
  HABITS: 'vocalife_habits',
  HABIT_LOGS: 'vocalife_habit_logs',
  JOURNAL: 'vocalife_journal',
  ACTIVITY_LOG: 'vocalife_activity_log',
  TRACKER_LEGACY: 'vocalife_tracker_legacy',
  SESSION: 'vocalife-session',
  MODE: 'vocalife-mode'
};

export const DEFAULT_PROFILE = {
  name: 'Luiza',
  occupation: 'Software Engineer & Creator',
  dailyRoutine: 'Morning workout, deep work sprints, evening walk, family dinner, and reading.',
  wakeUpTime: '07:00',
  sleepTime: '23:00',
  workStart: '09:30',
  workEnd: '17:30',
  onboardingCompleted: true,
  createdAt: new Date().toISOString()
};

export const DEFAULT_PREFERENCES = {
  notificationsEnabled: true,
  morningBriefing: true,
  morningBriefingTime: '08:00',
  upcomingTasks: true,
  upcomingTaskAlertMinutes: 15,
  habitReminders: true,
  habitReminderTime: '18:00',
  eveningReview: true,
  eveningReviewTime: '21:00',
  quietHoursEnabled: true,
  quietHoursStart: '22:30',
  quietHoursEnd: '07:00',
  language: 'en-IN',
  themeMode: 'aurora'
};

export const DEFAULT_GOALS = [
  {
    id: 'goal-1',
    title: 'Master React 19 & System Architecture',
    category: 'growth',
    targetDate: new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10),
    progress: 60,
    milestones: [
      { id: 'm-1', text: 'Complete React 19 documentation study', completed: true },
      { id: 'm-2', text: 'Build modular architecture demo', completed: true },
      { id: 'm-3', text: 'Perform end-to-end integration test', completed: false }
    ],
    createdAt: new Date().toISOString()
  },
  {
    id: 'goal-2',
    title: 'Run a 10K Marathon',
    category: 'wellness',
    targetDate: new Date(Date.now() + 60 * 864e5).toISOString().slice(0, 10),
    progress: 40,
    milestones: [
      { id: 'm-4', text: 'Run 3K three times a week', completed: true },
      { id: 'm-5', text: 'Run 5K continuous weekend run', completed: false },
      { id: 'm-6', text: 'Run 8K benchmark race pace', completed: false }
    ],
    createdAt: new Date().toISOString()
  },
  {
    id: 'goal-3',
    title: 'Publish Weekly Tech Newsletter',
    category: 'focus',
    targetDate: new Date(Date.now() + 14 * 864e5).toISOString().slice(0, 10),
    progress: 75,
    milestones: [
      { id: 'm-7', text: 'Curate 5 top engineering topics', completed: true },
      { id: 'm-8', text: 'Draft deep-dive article', completed: true },
      { id: 'm-9', text: 'Send issue to 500 subscribers', completed: false }
    ],
    createdAt: new Date().toISOString()
  }
];

export const DEFAULT_HABITS = [
  { id: 'walk', label: 'Morning walk & fresh air', cat: 'wellness' },
  { id: 'meds', label: 'Hydration & vitamins', cat: 'wellness' },
  { id: 'read', label: 'Read 20 minutes', cat: 'growth' },
  { id: 'plan', label: 'Plan tomorrow evening', cat: 'focus' },
  { id: 'family', label: 'Family & dinner check-in', cat: 'life' },
  { id: 'screen', label: 'Screens off 30 min before bed', cat: 'wellness' }
];

export const DEFAULT_SCHEDULE = [
  {
    id: 'blk-1',
    start: '07:30',
    end: '08:30',
    title: 'Morning Walk & Hydration',
    category: 'wellness',
    priority: 'medium',
    fixed: false,
    status: 'completed',
    completedAt: new Date(Date.now() - 4 * 3600e3).toISOString(),
    dayOffset: 0
  },
  {
    id: 'blk-2',
    start: '09:30',
    end: '11:30',
    title: 'Core Deep Work Block',
    category: 'focus',
    priority: 'high',
    fixed: false,
    status: 'completed',
    completedAt: new Date(Date.now() - 2 * 3600e3).toISOString(),
    dayOffset: 0
  },
  {
    id: 'blk-3',
    start: '12:30',
    end: '13:30',
    title: 'Lunch & Family Check-in',
    category: 'life',
    priority: 'high',
    fixed: true,
    status: 'pending',
    dayOffset: 0
  },
  {
    id: 'blk-4',
    start: '14:00',
    end: '16:00',
    title: 'Skill Practice & Study Sprint',
    category: 'growth',
    priority: 'medium',
    fixed: false,
    status: 'pending',
    dayOffset: 0
  },
  {
    id: 'blk-5',
    start: '17:30',
    end: '18:30',
    title: 'Errands & Grocery / Market',
    category: 'errands',
    priority: 'low',
    fixed: false,
    status: 'pending',
    dayOffset: 0
  },
  {
    id: 'blk-6',
    start: '20:30',
    end: '21:30',
    title: 'Evening Wind-Down & Reflection',
    category: 'wellness',
    priority: 'medium',
    fixed: false,
    status: 'pending',
    dayOffset: 0
  }
];

export const DEFAULT_JOURNAL = [
  {
    id: 'j-1',
    date: new Date(Date.now() - 864e5).toISOString().slice(0, 10),
    achievements: 'Completed the core design system and shipped 2 major client PRs on time.',
    challenges: 'Felt tired in the afternoon after poor sleep.',
    reflections: 'Taking a 15-minute walk before coding helped regain sharpness.',
    mood: 'good',
    tags: ['work', 'wellness'],
    createdAt: new Date(Date.now() - 864e5).toISOString()
  }
];

export function safeRead(key, fallback) {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed !== null && parsed !== undefined ? parsed : fallback;
  } catch (err) {
    console.warn(`[VocaLife Storage] Failed to read key "${key}", falling back.`, err);
    return fallback;
  }
}

export function safeWrite(key, data) {
  if (typeof window === 'undefined') return false;
  try {
    localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch (err) {
    console.error(`[VocaLife Storage] Failed to write key "${key}".`, err);
    return false;
  }
}

export function clearAllVocaLifeData() {
  if (typeof window === 'undefined') return;
  Object.values(STORAGE_KEYS).forEach((k) => {
    try { localStorage.removeItem(k); } catch { }
  });
}

export function exportAllData() {
  const bundle = {};
  Object.entries(STORAGE_KEYS).forEach(([name, key]) => {
    bundle[name] = safeRead(key, null);
  });
  return JSON.stringify(bundle, null, 2);
}

export function importAllData(jsonStr) {
  try {
    const bundle = JSON.parse(jsonStr);
    Object.entries(STORAGE_KEYS).forEach(([name, key]) => {
      if (bundle[name] !== undefined && bundle[name] !== null) {
        safeWrite(key, bundle[name]);
      }
    });
    return true;
  } catch (err) {
    console.error('[VocaLife Storage] Import error:', err);
    return false;
  }
}
