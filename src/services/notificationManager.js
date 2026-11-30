/**
 * Browser Notification & In-App Alert System for VocaLife AI
 * Respects quiet hours, preferences, snooze, and provides fallback in-app toasts.
 */

import { timeToMinutes } from './scheduler';

export class NotificationManager {
  constructor(getPreferences, onInAppToast) {
    this.getPreferences = getPreferences;
    this.onInAppToast = onInAppToast;
    this.snoozedUntil = {};
    this.sentAlertsToday = new Set();
  }

  static async requestPermission() {
    if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
    if (Notification.permission === 'granted') return 'granted';
    try {
      const res = await Notification.requestPermission();
      return res;
    } catch {
      return 'denied';
    }
  }

  isQuietHours(prefs) {
    if (!prefs.quietHoursEnabled) return false;
    const now = new Date();
    const curMins = now.getHours() * 60 + now.getMinutes();
    const startMins = timeToMinutes(prefs.quietHoursStart || '22:30');
    const endMins = timeToMinutes(prefs.quietHoursEnd || '07:00');

    if (startMins > endMins) {
      // e.g. 22:30 to 07:00 overnight
      return curMins >= startMins || curMins < endMins;
    }
    return curMins >= startMins && curMins < endMins;
  }

  sendNotification({ id, title, body, type = 'info', tag = 'vocalife-alert', onSnooze = null }) {
    const prefs = this.getPreferences();
    if (!prefs.notificationsEnabled) return;

    // Check snooze
    if (id && this.snoozedUntil[id] && Date.now() < this.snoozedUntil[id]) {
      return;
    }

    // Check quiet hours
    if (this.isQuietHours(prefs)) {
      console.log(`[NotificationManager] Suppressed during quiet hours: ${title}`);
      return;
    }

    // Trigger in-app toast
    if (this.onInAppToast) {
      this.onInAppToast({
        id: id || `notif-${Date.now()}`,
        title,
        body,
        type,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      });
    }

    // Browser Notification API
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      try {
        const notif = new Notification(`VocaLife: ${title}`, {
          body,
          icon: '/favicon.ico',
          tag
        });
        notif.onclick = () => {
          window.focus();
        };
      } catch (e) {
        console.warn('Browser notification error:', e);
      }
    }
  }

  snooze(id, minutes = 10) {
    this.snoozedUntil[id] = Date.now() + minutes * 60 * 1000;
  }

  /**
   * Periodic check called every minute to evaluate upcoming tasks,
   * morning briefing, habit reminders, and evening reviews.
   */
  checkPeriodic(schedule = [], habits = [], dayHabits = {}) {
    const prefs = this.getPreferences();
    if (!prefs.notificationsEnabled || this.isQuietHours(prefs)) return;

    const now = new Date();
    const curTimeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const curMins = now.getHours() * 60 + now.getMinutes();
    const todayKey = now.toISOString().slice(0, 10);

    // 1. Morning Briefing
    if (prefs.morningBriefing && curTimeStr === (prefs.morningBriefingTime || '08:00')) {
      const alertKey = `morning-briefing-${todayKey}`;
      if (!this.sentAlertsToday.has(alertKey)) {
        this.sentAlertsToday.add(alertKey);
        const plannedCount = schedule.filter((i) => !i.dayOffset && i.status !== 'skipped').length;
        this.sendNotification({
          id: alertKey,
          title: '🌅 Morning Briefing Ready',
          body: `You have ${plannedCount} focus blocks planned for today. Start with a clear mind!`
        });
      }
    }

    // 2. Upcoming Task Alerts (15 mins before start)
    if (prefs.upcomingTasks) {
      const leadMins = prefs.upcomingTaskAlertMinutes || 15;
      schedule.forEach((task) => {
        if (task.status === 'completed' || task.status === 'skipped' || task.dayOffset) return;
        const taskStartMins = timeToMinutes(task.start);
        const diff = taskStartMins - curMins;

        if (diff > 0 && diff <= leadMins) {
          const alertKey = `upcoming-${task.id}-${todayKey}`;
          if (!this.sentAlertsToday.has(alertKey)) {
            this.sentAlertsToday.add(alertKey);
            this.sendNotification({
              id: alertKey,
              title: `Upcoming: ${task.title}`,
              body: `Starts at ${task.start} (in ${diff} minutes). Get ready to transition!`
            });
          }
        }
      });
    }

    // 3. Habit Reminders (e.g., at 18:00)
    if (prefs.habitReminders && curTimeStr === (prefs.habitReminderTime || '18:00')) {
      const alertKey = `habit-reminder-${todayKey}`;
      if (!this.sentAlertsToday.has(alertKey)) {
        this.sentAlertsToday.add(alertKey);
        const completedHabits = Object.values(dayHabits).filter(Boolean).length;
        const totalHabits = habits.length;
        this.sendNotification({
          id: alertKey,
          title: '🌱 Daily Habit Check-In',
          body: `You have checked off ${completedHabits} of ${totalHabits} habits today. Keep the streak alive!`
        });
      }
    }

    // 4. Evening Review (e.g., at 21:00)
    if (prefs.eveningReview && curTimeStr === (prefs.eveningReviewTime || '21:00')) {
      const alertKey = `evening-review-${todayKey}`;
      if (!this.sentAlertsToday.has(alertKey)) {
        this.sentAlertsToday.add(alertKey);
        this.sendNotification({
          id: alertKey,
          title: '🌙 Evening Reflection Time',
          body: 'Take 2 minutes to record your daily wins and reflections in your Journal.'
        });
      }
    }
  }
}
