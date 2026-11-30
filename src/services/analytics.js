/**
 * Analytics & Rule-Based Weekly Report Engine for VocaLife AI
 * Aggregates user metrics, completion rates, streaks, and generates
 * deterministic, actionable insights.
 */

export function calculateHabitStreak(habitLogs = {}, habitId) {
  let streak = 0;
  const d = new Date();
  for (let i = 0; i < 90; i++) {
    const k = new Date(d.getTime() - i * 864e5).toISOString().slice(0, 10);
    const dayLog = habitLogs[k];
    if (dayLog && dayLog[habitId]) {
      streak++;
    } else if (i > 0) {
      break;
    }
  }
  return streak;
}

export function calculateWeeklyStats({ schedule = [], taskHistory = [], habitLogs = {}, habits = [], goals = [] }) {
  const now = new Date();
  const past7Days = Array.from({ length: 7 }, (_, i) => {
    const dt = new Date(now.getTime() - (6 - i) * 864e5);
    return {
      dateKey: dt.toISOString().slice(0, 10),
      dayLabel: dt.toLocaleDateString([], { weekday: 'short' }),
      fullDate: dt.toLocaleDateString([], { month: 'short', day: 'numeric' })
    };
  });

  // Calculate task completions in the past 7 days
  const completedTasks = schedule.filter((t) => t.status === 'completed');
  const skippedTasks = schedule.filter((t) => t.status === 'skipped');
  const postponedTasks = schedule.filter((t) => t.status === 'postponed' || (t.dayOffset || 0) > 0);
  const pendingTasks = schedule.filter((t) => t.status === 'pending');
  const totalTasks = schedule.length;

  const taskCompletionRate = totalTasks > 0 ? Math.round((completedTasks.length / totalTasks) * 100) : 0;

  // Habit consistency across the 7 days
  let totalHabitOpportunities = past7Days.length * (habits.length || 1);
  let completedHabitCheckins = 0;

  const dailyHabitScores = past7Days.map(({ dateKey, dayLabel }) => {
    const dayData = habitLogs[dateKey] || {};
    const count = Object.values(dayData).filter(Boolean).length;
    completedHabitCheckins += count;
    const scorePct = habits.length > 0 ? Math.round((count / habits.length) * 100) : 0;
    return { dateKey, dayLabel, count, scorePct };
  });

  const habitConsistencyRate = Math.min(100, Math.round((completedHabitCheckins / totalHabitOpportunities) * 100));

  // Goal average progress
  const totalGoalProgress = goals.reduce((acc, g) => acc + (g.progress || 0), 0);
  const avgGoalProgress = goals.length > 0 ? Math.round(totalGoalProgress / goals.length) : 0;

  // Rule-Based Suggestions
  const suggestions = [];

  if (taskCompletionRate >= 80) {
    suggestions.push({
      type: 'praise',
      title: 'Outstanding Execution',
      text: 'You completed over 80% of your scheduled blocks. Your rhythm is solid.'
    });
  } else if (taskCompletionRate < 50) {
    suggestions.push({
      type: 'adjustment',
      title: 'Lighten Block Density',
      text: 'Completion rate fell below 50%. Try scheduling fewer blocks with 15-minute buffer breaks between sprints.'
    });
  }

  if (postponedTasks.length >= 2) {
    suggestions.push({
      type: 'warning',
      title: 'Address Postponement Patterns',
      text: `${postponedTasks.length} tasks were pushed forward this week. Consider moving demanding tasks earlier in the morning.`
    });
  }

  if (habitConsistencyRate >= 70) {
    suggestions.push({
      type: 'praise',
      title: 'Strong Habit Consistency',
      text: `You maintained a ${habitConsistencyRate}% habit adherence rate. Small daily wins compound significantly.`
    });
  } else {
    suggestions.push({
      type: 'tip',
      title: 'Habit Stacking Tip',
      text: 'Pair your habit check-ins with existing anchors (e.g., drink water right after waking up).'
    });
  }

  return {
    past7Days,
    totalTasks,
    completedTasksCount: completedTasks.length,
    skippedTasksCount: skippedTasks.length,
    postponedTasksCount: postponedTasks.length,
    pendingTasksCount: pendingTasks.length,
    taskCompletionRate,
    habitConsistencyRate,
    dailyHabitScores,
    avgGoalProgress,
    completedTasksList: completedTasks,
    incompleteTasksList: [...pendingTasks, ...skippedTasks],
    suggestions
  };
}
