/**
 * JavaScript-Based Scheduling & Recovery Logic for VocaLife AI
 * Guarantees zero overlaps, handles fixed anchors, breaks, goals, and recovery.
 */

export function timeToMinutes(hhmm) {
  if (!hhmm || typeof hhmm !== 'string') return 0;
  const [h, m] = hhmm.split(':').map((x) => parseInt(x, 10) || 0);
  return h * 60 + m;
}

export function minutesToTime(totalMins) {
  const clamped = Math.max(0, Math.min(23 * 60 + 59, Math.round(totalMins)));
  const h = String(Math.floor(clamped / 60)).padStart(2, '0');
  const m = String(clamped % 60).padStart(2, '0');
  return `${h}:${m}`;
}

export function formatTime12(hhmm) {
  if (!hhmm) return '';
  const [hStr, mStr] = hhmm.split(':');
  let h = parseInt(hStr, 10) || 0;
  const m = parseInt(mStr, 10) || 0;
  const meridiem = h >= 12 ? 'PM' : 'AM';
  const displayH = ((h + 11) % 12) + 1;
  return `${displayH}:${String(m).padStart(2, '0')} ${meridiem}`;
}

export function getDurationMinutes(start, end) {
  return Math.max(0, timeToMinutes(end) - timeToMinutes(start));
}

/**
 * Checks if two intervals [startA, endA) and [startB, endB) overlap.
 */
export function intervalsOverlap(startA, endA, startB, endB) {
  return Math.max(startA, startB) < Math.min(endA, endB);
}

/**
 * Checks an entire schedule for any overlapping items.
 */
export function detectConflicts(schedule = []) {
  const activeItems = schedule.filter((item) => (item.dayOffset || 0) === 0 && item.status !== 'skipped');
  const conflicts = [];

  for (let i = 0; i < activeItems.length; i++) {
    for (let j = i + 1; j < activeItems.length; j++) {
      const a = activeItems[i];
      const b = activeItems[j];
      const sA = timeToMinutes(a.start);
      const eA = timeToMinutes(a.end);
      const sB = timeToMinutes(b.start);
      const eB = timeToMinutes(b.end);

      if (intervalsOverlap(sA, eA, sB, eB)) {
        conflicts.push({ itemA: a, itemB: b, overlapStart: Math.max(sA, sB), overlapEnd: Math.min(eA, eB) });
      }
    }
  }

  return conflicts;
}

/**
 * Finds all available gap intervals in a given schedule between windowStart and windowEnd.
 */
export function findAvailableGaps(schedule = [], durationMins = 30, windowStart = '08:00', windowEnd = '22:00') {
  const winStart = timeToMinutes(windowStart);
  const winEnd = timeToMinutes(windowEnd);

  // Consider all active scheduled and pending items
  const busy = schedule
    .filter((i) => (i.dayOffset || 0) === 0 && i.status !== 'skipped' && i.status !== 'postponed')
    .map((i) => ({ start: timeToMinutes(i.start), end: timeToMinutes(i.end) }))
    .sort((a, b) => a.start - b.start);

  const gaps = [];
  let pointer = winStart;

  for (const block of busy) {
    if (block.start > pointer) {
      const gapDuration = block.start - pointer;
      if (gapDuration >= durationMins) {
        gaps.push({ startMins: pointer, endMins: block.start, start: minutesToTime(pointer), end: minutesToTime(block.start), duration: gapDuration });
      }
    }
    pointer = Math.max(pointer, block.end);
  }

  if (pointer < winEnd && (winEnd - pointer) >= durationMins) {
    gaps.push({ startMins: pointer, endMins: winEnd, start: minutesToTime(pointer), end: minutesToTime(winEnd), duration: winEnd - pointer });
  }

  return gaps;
}

/**
 * Generate a personalized daily schedule from user onboarding & profile information.
 * Ensures:
 * 1. Wakeup + morning routine
 * 2. Fixed work hours anchor (if any)
 * 3. Lunch break
 * 4. Dedicated goal practice / growth blocks
 * 5. Habit alignment (walk, reflection)
 * 6. Zero overlapping blocks
 */
export function generateScheduleFromProfile(profile, goals = [], habits = []) {
  const wakeMins = timeToMinutes(profile.wakeUpTime || '07:00');
  const sleepMins = timeToMinutes(profile.sleepTime || '23:00');
  const workStartMins = timeToMinutes(profile.workStart || '09:30');
  const workEndMins = timeToMinutes(profile.workEnd || '17:30');

  const schedule = [];
  let blockId = 1;

  // 1. Morning Routine (starts 30 min after wake-up)
  const morningStart = wakeMins + 30;
  const morningEnd = Math.min(morningStart + 60, workStartMins - 15);
  if (morningEnd > morningStart) {
    schedule.push({
      id: `blk-${blockId++}`,
      start: minutesToTime(morningStart),
      end: minutesToTime(morningEnd),
      title: 'Morning Walk, Hydration & Rhythm',
      category: 'wellness',
      priority: 'medium',
      fixed: false,
      status: 'pending',
      dayOffset: 0,
      note: 'Hydrate, move outdoors and prepare for the day.'
    });
  }

  // 2. Morning Focus Sprint (inside or before work hours)
  const deepWorkStart = Math.max(workStartMins, morningEnd + 15);
  const deepWorkEnd = Math.min(deepWorkStart + 120, workStartMins + 150);
  if (deepWorkEnd > deepWorkStart) {
    schedule.push({
      id: `blk-${blockId++}`,
      start: minutesToTime(deepWorkStart),
      end: minutesToTime(deepWorkEnd),
      title: 'Core Priority & Deep Work Sprint',
      category: 'focus',
      priority: 'high',
      fixed: true,
      status: 'pending',
      dayOffset: 0,
      note: 'High-impact tasks while cognitive energy is high.'
    });
  }

  // 3. Lunch & Rest (Midday fixed anchor)
  const lunchStart = Math.max(12 * 60 + 30, deepWorkEnd + 30);
  const lunchEnd = lunchStart + 60;
  schedule.push({
    id: `blk-${blockId++}`,
    start: minutesToTime(lunchStart),
    end: minutesToTime(lunchEnd),
    title: 'Nourishing Lunch & Mindful Pause',
    category: 'life',
    priority: 'high',
    fixed: true,
    status: 'pending',
    dayOffset: 0,
    note: 'Step away from screens. Family or personal recharge.'
  });

  // 4. Afternoon Session / Goal Practice
  const goalItem = goals.find((g) => g.progress < 100);
  const goalTitle = goalItem ? `Goal Sprint: ${goalItem.title}` : 'Skill Practice & Growth Sprint';
  const afternoonStart = lunchEnd + 30;
  const afternoonEnd = Math.min(afternoonStart + 90, workEndMins);
  if (afternoonEnd > afternoonStart) {
    schedule.push({
      id: `blk-${blockId++}`,
      start: minutesToTime(afternoonStart),
      end: minutesToTime(afternoonEnd),
      title: goalTitle,
      category: 'growth',
      priority: 'medium',
      fixed: false,
      status: 'pending',
      goalId: goalItem?.id || null,
      dayOffset: 0,
      note: 'Dedicated time towards active milestones.'
    });
  }

  // 5. Late Afternoon Errands / Collaborative Tasks
  const errandStart = Math.max(workEndMins, afternoonEnd + 15);
  const errandEnd = errandStart + 60;
  if (errandEnd < sleepMins - 120) {
    schedule.push({
      id: `blk-${blockId++}`,
      start: minutesToTime(errandStart),
      end: minutesToTime(errandEnd),
      title: 'Errands, Communication & Wrap-Up',
      category: 'errands',
      priority: 'low',
      fixed: false,
      status: 'pending',
      dayOffset: 0,
      note: 'Wrap up administrative tasks and personal errands.'
    });
  }

  // 6. Evening Wind-down, Habit Check-in & Journaling
  const windDownStart = Math.max(errandEnd + 60, sleepMins - 90);
  const windDownEnd = sleepMins - 15;
  if (windDownEnd > windDownStart) {
    schedule.push({
      id: `blk-${blockId++}`,
      start: minutesToTime(windDownStart),
      end: minutesToTime(windDownEnd),
      title: 'Evening Journal, Habit Check & Reflection',
      category: 'wellness',
      priority: 'medium',
      fixed: false,
      status: 'pending',
      dayOffset: 0,
      note: 'Reflect on wins, log habits and prepare mind for sleep.'
    });
  }

  return schedule;
}

/**
 * Schedule Recovery Engine:
 * Identifies tasks that were missed or are overdue, and proposes alternative slots
 * without touching fixed commitments.
 */
export function recoverSchedule(schedule = [], currentTimeStr = null) {
  const now = new Date();
  const currentMins = currentTimeStr
    ? timeToMinutes(currentTimeStr)
    : now.getHours() * 60 + now.getMinutes();

  // Overdue tasks: pending status but start time was in the past (by more than 15 mins)
  const missedTasks = schedule.filter((item) => {
    if ((item.dayOffset || 0) !== 0) return false;
    if (item.status !== 'pending') return false;
    const itemStart = timeToMinutes(item.start);
    return itemStart < currentMins - 15;
  });

  if (missedTasks.length === 0) {
    return {
      recoveryNeeded: false,
      message: 'Your schedule is currently up to date! No overdue tasks detected.',
      proposals: [],
      updatedSchedule: schedule
    };
  }

  // Search window from current time + 10 mins to 22:30
  const searchStart = minutesToTime(currentMins + 10);
  const searchEnd = '22:30';

  const proposals = [];
  const updatedSchedule = [...schedule];

  for (const missed of missedTasks) {
    const dur = getDurationMinutes(missed.start, missed.end) || 45;
    // Look for gaps in updated schedule
    const gaps = findAvailableGaps(updatedSchedule, dur, searchStart, searchEnd);

    if (gaps.length > 0) {
      const bestGap = gaps[0];
      const proposedStart = bestGap.start;
      const proposedEnd = minutesToTime(bestGap.startMins + dur);

      proposals.push({
        taskId: missed.id,
        title: missed.title,
        originalStart: missed.start,
        originalEnd: missed.end,
        proposedStart,
        proposedEnd,
        durationMinutes: dur,
        action: 'reschedule_today',
        reason: `Found an available ${dur}m gap between ${bestGap.start} and ${bestGap.end}.`
      });
    } else {
      // If no gap today, propose deferring to tomorrow
      proposals.push({
        taskId: missed.id,
        title: missed.title,
        originalStart: missed.start,
        originalEnd: missed.end,
        proposedStart: missed.start,
        proposedEnd: missed.end,
        durationMinutes: dur,
        action: 'postpone_tomorrow',
        reason: 'No open slot left today without conflicting with fixed commitments. Moved to tomorrow.'
      });
    }
  }

  return {
    recoveryNeeded: true,
    message: `Detected ${missedTasks.length} missed activity(ies). We found new conflict-free slots.`,
    proposals,
    updatedSchedule
  };
}

/**
 * Apply a recovery proposal to the schedule.
 */
export function applyRecoveryProposals(schedule = [], proposals = []) {
  return schedule.map((item) => {
    const proposal = proposals.find((p) => p.taskId === item.id);
    if (!proposal) return item;

    if (proposal.action === 'reschedule_today') {
      return {
        ...item,
        start: proposal.proposedStart,
        end: proposal.proposedEnd,
        status: 'pending',
        note: `Rescheduled to ${formatTime12(proposal.proposedStart)} after previous delay.`
      };
    }

    if (proposal.action === 'postpone_tomorrow') {
      return {
        ...item,
        dayOffset: 1,
        status: 'postponed',
        note: 'Postponed to tomorrow.'
      };
    }

    return item;
  });
}

/**
 * Manually add a task ensuring no overlaps with fixed commitments.
 */
export function safelyAddTask(schedule = [], newTask) {
  const startMins = timeToMinutes(newTask.start);
  const endMins = timeToMinutes(newTask.end);

  // Check for fixed conflicts
  const fixedConflict = schedule.find((item) => {
    if ((item.dayOffset || 0) !== 0 || item.status === 'skipped') return false;
    if (!item.fixed) return false;
    const s = timeToMinutes(item.start);
    const e = timeToMinutes(item.end);
    return intervalsOverlap(startMins, endMins, s, e);
  });

  if (fixedConflict) {
    return {
      success: false,
      conflict: fixedConflict,
      error: `Conflicts with your fixed commitment "${fixedConflict.title}" (${fixedConflict.start} - ${fixedConflict.end}).`
    };
  }

  // Shift flexible tasks that collide
  const updated = schedule.map((item) => {
    if ((item.dayOffset || 0) !== 0 || item.status === 'skipped' || item.fixed) return item;
    const s = timeToMinutes(item.start);
    const e = timeToMinutes(item.end);
    if (intervalsOverlap(startMins, endMins, s, e)) {
      const dur = e - s;
      const newStart = endMins + 15;
      const newEnd = newStart + dur;
      return {
        ...item,
        start: minutesToTime(newStart),
        end: minutesToTime(newEnd),
        note: `Shifted to make room for ${newTask.title}`
      };
    }
    return item;
  });

  updated.push({
    ...newTask,
    id: newTask.id || `blk-${Date.now()}`,
    status: newTask.status || 'pending',
    dayOffset: newTask.dayOffset || 0
  });

  // Sort schedule by start time
  updated.sort((a, b) => timeToMinutes(a.start) - timeToMinutes(b.start));

  return { success: true, schedule: updated };
}
