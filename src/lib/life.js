export const CATS = {
  wellness: { label: 'Health & Wellness', color: '#10b981', emoji: '🌿' },
  focus: { label: 'Work & Focus', color: '#38bdf8', emoji: '🎯' },
  life: { label: 'Family & Life', color: '#f472b6', emoji: '🏠' },
  growth: { label: 'Study & Growth', color: '#a78bfa', emoji: '📚' },
  errands: { label: 'Errands', color: '#fbbf24', emoji: '🛒' },
  other: { label: 'Other', color: '#94a3b8', emoji: '📌' }
};
const MAP = { wellness: 'wellness', movement: 'wellness', 'check-in': 'wellness', focus: 'focus', task: 'focus', priority: 'focus', life: 'life', growth: 'growth', learning: 'growth', errands: 'errands' };
export const catOf = (item) => MAP[item?.category] || 'other';
export const toMin = (t = '00:00') => { const [h, m] = t.split(':').map(Number); return h * 60 + (m || 0); };
export const fmtTime = (t) => { const [h, m] = t.split(':').map(Number); return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`; };
export const dur = (i) => Math.max(0, toMin(i.end) - toMin(i.start));
export const fmtDur = (m) => (m >= 60 ? `${Math.floor(m / 60)}h${m % 60 ? ` ${m % 60}m` : ''}` : `${m}m`);
export const todayKey = () => new Date().toLocaleDateString('en-CA');
export const MOODS = [
  { id: 'great', emoji: '😄', label: 'Great' }, { id: 'good', emoji: '🙂', label: 'Good' },
  { id: 'okay', emoji: '😐', label: 'Okay' }, { id: 'low', emoji: '😔', label: 'Low' }, { id: 'stressed', emoji: '😣', label: 'Stressed' }
];
export const HABITS = [
  { id: 'walk', label: 'Morning walk', cat: 'wellness' }, { id: 'meds', label: 'Medicine / vitamins', cat: 'wellness' },
  { id: 'read', label: 'Read 20 minutes', cat: 'growth' }, { id: 'plan', label: 'Plan tomorrow', cat: 'focus' },
  { id: 'family', label: 'Family time', cat: 'life' }, { id: 'screen', label: 'Screens off by 10 PM', cat: 'wellness' }
];
export const GOALS = { water: 8, sleep: 8, steps: 8000, mindful: 15 };
export const emptyDay = () => ({ water: 0, sleep: 0, steps: 0, mindful: 0, mood: null, habits: {} });
export const DEMO_USER = { id: 'u-demo', name: 'Luiza', email: 'coach@vocalife.ai', password: 'Vocalife@123' };
