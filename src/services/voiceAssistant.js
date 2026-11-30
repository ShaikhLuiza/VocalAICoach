/**
 * Enhanced Voice Assistant & Rule-Based Intent Engine for VocaLife AI
 * Uses browser Web Speech API (SpeechRecognition & SpeechSynthesis).
 * 100% client-side deterministic JavaScript logic without external AI APIs.
 */

import { formatTime12, timeToMinutes, minutesToTime, safelyAddTask } from './scheduler';

export const SpeechRecognition =
  typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null;

/**
 * Text-to-Speech synthesis with speech queue cancellation and natural voice selection.
 */
export function speakText(text, lang = 'en-IN') {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = 1.0;
    utterance.pitch = 1.0;

    const voices = window.speechSynthesis.getVoices();
    const matchedVoice = voices.find((v) => v.lang === lang || v.lang.startsWith(lang.slice(0, 2)));
    if (matchedVoice) utterance.voice = matchedVoice;

    window.speechSynthesis.speak(utterance);
  } catch (err) {
    console.warn('Speech synthesis notice:', err);
  }
}

/**
 * Parses time expressions such as "10 am", "2:30 pm", "17:00", "5:30", "6"
 */
export function parseTimeExpression(text) {
  if (!text) return null;
  const match = text.match(/\b(?:at\s*)?(\d{1,2})(?::([0-5]\d))?\s*(am|pm|a\.m\.|p\.m\.)?\b/i);
  if (!match) return null;

  let h = parseInt(match[1], 10);
  const m = match[2] ? parseInt(match[2], 10) : 0;
  const meridiem = (match[3] || '').toLowerCase().replace(/\./g, '');

  if (meridiem === 'pm' && h < 12) h += 12;
  if (meridiem === 'am' && h === 12) h = 0;

  if (h >= 0 && h < 24 && m >= 0 && m < 60) {
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }
  return null;
}

/**
 * Comprehensive Dynamic Coaching Response Engine
 * Returns personalized empathetic advice and structured actionable suggestions.
 */
export function generateCoachResponse(cleanText, lang = 'en-IN') {
  const lower = cleanText.toLowerCase();

  const isHectic = /(hectic|overwhelm|too much|busy|long day|exhaust|tired|burnout|thak|bahot|bahut|ajj|aaj|baki|manage|व्यस्त|तनाव|बहुत|आज|बाकी)/i.test(cleanText);
  const isSadOrStressed = /(stress|anxious|anxiety|worried|sad|depressed|low|down|upset|heavy|dukhi|pareshaan|pareshan|tension)/i.test(cleanText);
  const mentionsStudy = /(study|topic|chapter|exam|revision|summary|padh|padhai|syllabus|notes|पढ़|पढ़ाई|अध्याय|विषय|सारांश)/i.test(cleanText);
  const mentionsMovement = /(gym|workout|exercise|walk|running|steps|व्यायाम|जिम|कसरत)/i.test(cleanText);
  const mentionsProcrastination = /(lazy|procrastinat|cant start|stuck|distract|phone|focus|motivat|mann nahi|man nahi)/i.test(cleanText);
  const mentionsPositive = /(great|good|awesome|happy|productive|energy|won|achieved|done|khatam|khush|mazza|badhiya)/i.test(cleanText);
  const mentionsEvening = /(night|sleep|bed|insomnia|wind down|dinner|so nahi|so jao|neend|raat)/i.test(cleanText);

  const suggestions = [];

  // 1. Hectic / Overwhelmed
  if (isHectic || isSadOrStressed) {
    suggestions.push({
      title: lang === 'hi-IN' ? 'Sirf ek zaroori kaam chuno' : 'Choose one single must-do',
      detail: lang === 'hi-IN'
        ? 'Jo kaam aaj sach mein zaroori hai, us par 15 minute focus karo. Baaki ko kal ke liye park karna bilkul theek hai.'
        : 'Pick the single most critical task and give it 15 focused minutes. Moving the rest to tomorrow protects your energy.',
      duration: '15 min',
      category: 'focus'
    });
    suggestions.push({
      title: lang === 'hi-IN' ? 'Paani piyo aur 5-min walk' : 'Hydrate & take a 5-minute breather',
      detail: lang === 'hi-IN'
        ? 'Screen se 5 minute ke liye door ho jao. Gehra saans lo aur paani piyo.'
        : 'Step away from screens for 5 minutes. Drink water and take three slow, grounding breaths.',
      duration: '5 min',
      category: 'wellness'
    });
  }

  // 2. Study / Learning
  if (mentionsStudy) {
    suggestions.push({
      title: lang === 'hi-IN' ? '10-min key points recap' : 'A 10-minute topic recap',
      detail: lang === 'hi-IN'
        ? 'Jo topic sabse important hai uski short summary padho aur bas 3 key points likho. Aaj ke liye itna kaafi hai.'
        : 'Review a concise summary of your core topic and note just 3 key points. That sustains your study streak without burnout.',
      duration: '10 min',
      category: 'growth'
    });
  }

  // 3. Movement / Gym
  if (mentionsMovement) {
    suggestions.push({
      title: lang === 'hi-IN' ? '20-min gentle home reset' : '20-minute movement reset',
      detail: lang === 'hi-IN'
        ? 'Agar gym miss hua toh ghar par halki stretching ya walk kar lo. Consistency zaroori hai, intensity nahi.'
        : 'If the gym feels heavy today, swap it for a 20-minute gentle walk or mobility stretches. Active recovery still counts.',
      duration: '20 min',
      category: 'wellness'
    });
  }

  // 4. Procrastination / Low Motivation
  if (mentionsProcrastination) {
    suggestions.push({
      title: lang === 'hi-IN' ? '2-Minute Rule' : 'The 2-Minute Micro Start',
      detail: lang === 'hi-IN'
        ? 'Poora task mat socho. Sirf 2 minute ke liye shuru karo, jaise file kholna ya pehla sentence likhna.'
        : 'Do not aim to complete the whole task. Just commit to 2 minutes of effortless starting, like opening the doc.',
      duration: '2 min',
      category: 'focus'
    });
    suggestions.push({
      title: lang === 'hi-IN' ? '25-minute Pomodoro' : 'Start a 25-minute focus sprint',
      detail: lang === 'hi-IN'
        ? 'Focus timer chalu karo aur phone doosre kamre mein rakh do.'
        : 'Start a 25-minute focus timer on your dock and silence notifications for one solid block.',
      duration: '25 min',
      category: 'focus'
    });
  }

  // 5. Positive / High energy
  if (mentionsPositive) {
    suggestions.push({
      title: lang === 'hi-IN' ? 'Journal mein win record karo' : 'Log your win in Journal',
      detail: lang === 'hi-IN'
        ? 'Apne is accomplishment ko Journal page par lock in karo taaki confidence bana rahe.'
        : 'Record this milestone in your Daily Journal to build long-term momentum.',
      duration: '3 min',
      category: 'life'
    });
  }

  // Default fallback suggestions if none matched
  if (suggestions.length === 0) {
    suggestions.push({
      title: lang === 'hi-IN' ? 'Ek chhota agla kadam' : 'One manageable next step',
      detail: lang === 'hi-IN'
        ? 'Batao abhi sabse zyada attention kis cheez ko chahiye—kaam, health ya routine? Hum milkar slot set karenge.'
        : 'Tell me what needs attention—a work sprint, taking a break, or adjusting your schedule—and we will solve it step by step.',
      duration: 'Your pace',
      category: 'focus'
    });
    suggestions.push({
      title: lang === 'hi-IN' ? 'Schedule review karo' : 'Review your Day Planner',
      detail: lang === 'hi-IN'
        ? 'My Day timeline khol kar dekho agla scheduled slot kaunsa hai.'
        : 'Check your Daily Planner timeline to see the next available priority block.',
      duration: '5 min',
      category: 'life'
    });
  }

  // Generate dynamic, empathetic coach message
  let coachMessage = '';

  if (lang === 'hi-IN') {
    if (isHectic) {
      coachMessage = 'Main samajh sakta hoon—hectic din ke baad sab kuch aaj hi khatam karna zaroori nahi hai. Pehle sirf ek must-do task chuno, baaki ko kal tak ke liye park kar dete hain. Kaunsa task sabse urgent hai?';
    } else if (isSadOrStressed) {
      coachMessage = 'Tumhara stress swabhavik hai. Apne upar zyada pressure mat dalo. Pehle ek lamba saans lo aur paani piyo; hum schedule ko aasan aur halka bana denge.';
    } else if (mentionsStudy) {
      coachMessage = 'Ek din padhai thodi kam hone se saari progress khatam nahi hoti. 10 minute ka quick recap continuity banaye rakhega. Kaunse topic ka revision karna hai?';
    } else if (mentionsMovement) {
      coachMessage = 'Pichhle dino ki mehnat ek rest day se kharab nahi hoti. Body ko recovery dena bhi growth ka hissa hai. Agar energy ho toh halki walk kar lo!';
    } else if (mentionsProcrastination) {
      coachMessage = 'Kabhi-kabhi shuru karna sabse mushkil hota hai. Poora kaam mat socho—sirf pehle 2 minute ke liye shuru karo. Main tumhare saath hoon.';
    } else if (mentionsPositive) {
      coachMessage = 'Zabardast! Yeh momentum dekh kar bohot accha laga. Is win ko celebrate karo aur journal mein save karo!';
    } else {
      coachMessage = 'Chalo isse manageable banate hain. Maine tumhare liye kuch practical steps soche hain—apni energy ke hisaab se choose karo.';
    }
  } else if (lang === 'mr-IN') {
    if (isHectic) {
      coachMessage = 'धावपळीचा दिवस झाला असेल तर आज सगळेच पूर्ण करणे गरजेचे नाही. आधी एक महत्त्वाचे काम निवडा; बाकी उद्यासाठी ठेवू शकता. खाली काही छोटे पर्याय दिले आहेत.';
    } else {
      coachMessage = 'हे सोपे करून पाहूया. तुमची ऊर्जा आणि प्राधान्यांनुसार खालीलपैकी एक छोटा पर्याय निवडा.';
    }
  } else {
    // English
    if (isHectic) {
      coachMessage = 'That sounds like a demanding day. Remember: you do not have to finish every single thing tonight. Choose one genuine must-do, and let the rest safely wait until tomorrow. What is the one priority that matters most?';
    } else if (isSadOrStressed) {
      coachMessage = 'I hear you. Feeling stressed or overwhelmed is a signal to slow down, not push harder. Drink a glass of water, pause for a moment, and let us adjust your schedule so you have room to breathe.';
    } else if (mentionsStudy) {
      coachMessage = 'One lighter study day does not erase your knowledge. A focused 10-minute active recall or chapter recap will protect your learning momentum without draining your energy.';
    } else if (mentionsMovement) {
      coachMessage = 'Consistency is not about punishment—rest is an essential part of progress. If you cannot hit the gym today, a 15-minute gentle walk or stretch at home is plenty.';
    } else if (mentionsProcrastination) {
      coachMessage = 'Starting is always the heaviest part. Do not think about finishing the entire task—just start the first 2 minutes. What is the very first button you need to click?';
    } else if (mentionsPositive) {
      coachMessage = 'That is tremendous progress! Take pride in completing that block. Locking that win in your Daily Journal will reinforce this great habit.';
    } else if (mentionsEvening) {
      coachMessage = 'Evening is time to transition your mind into recovery mode. Disconnect from work screens, hydrate, and let tomorrow’s schedule take care of itself.';
    } else {
      coachMessage = `I am tracking with you on "${cleanText}". Let us break down your next move into an effortless step. Check out the suggestions below.`;
    }
  }

  return {
    coachMessage,
    suggestions
  };
}

/**
 * Main Rule-Based Voice Command & Intent Parser
 */
export function parseVoiceIntent(rawText, context = {}) {
  const text = (rawText || '').trim();
  const cleanText = text;
  const lower = text.toLowerCase();
  const { schedule = [], goals = [], habits = [], profile = {} } = context;

  // ==========================================
  // 1. PROFILE UPDATES VIA VOICE
  // ==========================================

  // 1.1 Name Update
  const nameMatch = lower.match(/(?:my name is|change my name to|update my name to|set name to|call me)\s+([a-z\s]+)/i);
  if (nameMatch && !/\b(goal|task|habit)\b/.test(lower)) {
    const newName = nameMatch[1].trim().split(' ').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
    if (newName.length > 1) {
      return {
        type: 'UPDATE_PROFILE',
        field: 'name',
        value: newName,
        reply: `I have updated your name to ${newName}.`
      };
    }
  }

  // 1.2 Occupation / Role Update
  const occMatch = lower.match(/(?:i am a|i work as a|my occupation is|my job is|change occupation to|update role to|set job to)\s+([a-z0-9\s,&/-]+)/i);
  if (occMatch && !/\b(goal|task|habit|timer)\b/.test(lower)) {
    const newOcc = occMatch[1].trim();
    if (newOcc.length > 2) {
      return {
        type: 'UPDATE_PROFILE',
        field: 'occupation',
        value: newOcc,
        reply: `I have updated your occupation to ${newOcc}.`
      };
    }
  }

  // 1.3 Wake-up Time Update
  if (/\b(wake|wake up|waking up|subah)\b/i.test(lower) && /\b(at|time|set|change|to)\b/i.test(lower)) {
    const time = parseTimeExpression(lower);
    if (time) {
      return {
        type: 'UPDATE_PROFILE_RHYTHM',
        field: 'wakeUpTime',
        value: time,
        reply: `Updated your wake-up time to ${formatTime12(time)} and recalibrated your morning rhythm.`
      };
    }
  }

  // 1.4 Sleep Time / Bedtime Update
  if (/\b(sleep|bedtime|sleeping|soja|wind down)\b/i.test(lower) && /\b(at|time|set|change|to)\b/i.test(lower)) {
    const time = parseTimeExpression(lower);
    if (time) {
      return {
        type: 'UPDATE_PROFILE_RHYTHM',
        field: 'sleepTime',
        value: time,
        reply: `Updated your bedtime to ${formatTime12(time)}. Sleep well!`
      };
    }
  }

  // 1.5 Work Hours (Start & End) Update
  const workHoursMatch = lower.match(/(?:work hours?|working hours?|work from)\s+(?:are\s+)?(?:from\s+)?(\d{1,2}(?::\d{2})?\s*(?:am|pm)?)\s+(?:to|until|-)\s+(\d{1,2}(?::\d{2})?\s*(?:am|pm)?)/i);
  if (workHoursMatch) {
    const startT = parseTimeExpression(workHoursMatch[1]);
    const endT = parseTimeExpression(workHoursMatch[2]);
    if (startT && endT) {
      return {
        type: 'UPDATE_WORK_HOURS',
        workStart: startT,
        workEnd: endT,
        reply: `Updated your working hours from ${formatTime12(startT)} to ${formatTime12(endT)}. Your schedule has been recalibrated.`
      };
    }
  }

  if (/\b(work starts|start work|work start)\b/i.test(lower)) {
    const time = parseTimeExpression(lower);
    if (time) {
      return {
        type: 'UPDATE_PROFILE_RHYTHM',
        field: 'workStart',
        value: time,
        reply: `Updated your work start time to ${formatTime12(time)}.`
      };
    }
  }

  if (/\b(work ends|finish work|work end)\b/i.test(lower)) {
    const time = parseTimeExpression(lower);
    if (time) {
      return {
        type: 'UPDATE_PROFILE_RHYTHM',
        field: 'workEnd',
        value: time,
        reply: `Updated your work end time to ${formatTime12(time)}.`
      };
    }
  }

  // 1.6 Daily Routine Update
  const routineMatch = lower.match(/(?:my daily routine is|update routine to|set routine to)\s+(.+)/i);
  if (routineMatch) {
    const routine = routineMatch[1].trim();
    return {
      type: 'UPDATE_PROFILE',
      field: 'dailyRoutine',
      value: routine,
      reply: `Saved your updated daily routine: "${routine}".`
    };
  }

  // ==========================================
  // 2. NAVIGATION INTENTS
  // ==========================================
  const navMatch = lower.match(/\b(?:open|go to|show|take me to|navigate to|kholo)\s+(?:the\s+|my\s+)?(home|dashboard|schedule|planner|my day|timeline|goals|goal|tracker|life tracker|journal|diary|coach|voice coach|weekly report|reports|report|activity|history|settings|profile|onboarding)\b/i);
  if (navMatch) {
    const rawTarget = navMatch[1].toLowerCase();
    const targetMap = {
      home: 'home',
      dashboard: 'dashboard',
      schedule: 'schedule',
      planner: 'schedule',
      'my day': 'schedule',
      timeline: 'schedule',
      goals: 'goals',
      goal: 'goals',
      tracker: 'tracker',
      'life tracker': 'tracker',
      journal: 'journal',
      diary: 'journal',
      coach: 'coach',
      'voice coach': 'coach',
      'weekly report': 'weekly-report',
      reports: 'weekly-report',
      report: 'weekly-report',
      activity: 'history',
      history: 'history',
      settings: 'settings',
      profile: 'settings',
      onboarding: 'onboarding'
    };
    const page = targetMap[rawTarget] || 'dashboard';
    return {
      type: 'NAVIGATE',
      page,
      reply: `Opening your ${rawTarget}.`
    };
  }

  // ==========================================
  // 3. CHECK SCHEDULE & UPCOMING TASKS
  // ==========================================
  if (
    /\b(what is my schedule|what's my schedule|what do i have|what is next|what's next|show my schedule|check schedule|aaj ka kya plan hai)\b/i.test(lower) ||
    (/\b(schedule|plan)\b/i.test(lower) && /\b(check|show|tell|what)\b/i.test(lower))
  ) {
    const now = new Date();
    const currentMins = now.getHours() * 60 + now.getMinutes();
    const activeTasks = schedule.filter((i) => (i.dayOffset || 0) === 0 && i.status !== 'skipped');
    const upcoming = activeTasks.find((i) => timeToMinutes(i.end) > currentMins && i.status !== 'completed');

    if (upcoming) {
      return {
        type: 'CHECK_SCHEDULE',
        reply: `Your upcoming activity is "${upcoming.title}" from ${formatTime12(upcoming.start)} to ${formatTime12(upcoming.end)}.`
      };
    }
    const completedCount = activeTasks.filter((i) => i.status === 'completed').length;
    return {
      type: 'CHECK_SCHEDULE',
      reply: `You have completed ${completedCount} of ${activeTasks.length} tasks scheduled for today. You are fully up to date!`
    };
  }

  // ==========================================
  // 4. SCHEDULE RECOVERY
  // ==========================================
  if (
    /\b(i missed|running late|late|delayed|behind schedule|recover schedule|fix schedule|thak gaya|let ho gaya)\b/i.test(lower)
  ) {
    return {
      type: 'SCHEDULE_RECOVERY',
      reply: "I detected your schedule shifted. Looking for available open slots to recover your tasks while protecting your fixed anchors."
    };
  }

  // ==========================================
  // 5. TASK COMPLETION & STATUS UPDATES
  // ==========================================
  const doneMatch = lower.match(/\b(?:mark|complete|finish|done|khatam)\s+(?:the\s+)?(.+?)(?:\s+(?:as\s+)?(?:done|completed|finished))?$/i);
  if (
    (/\b(done|complete|completed|finish|finished)\b/i.test(lower) && !/\b(add|create|schedule|habit)\b/i.test(lower)) ||
    lower.startsWith('mark ')
  ) {
    let targetTitle = (doneMatch && doneMatch[1]) ? doneMatch[1].trim() : lower;
    targetTitle = targetTitle.replace(/\b(task|block|activity|mark|as|done|completed|finished)\b/gi, '').trim();

    // Check if user is trying to complete a habit
    const matchedHabit = habits.find((h) => h.label.toLowerCase().includes(targetTitle) || targetTitle.includes(h.label.toLowerCase()));
    if (matchedHabit && /\b(habit)\b/i.test(lower)) {
      return {
        type: 'TOGGLE_HABIT',
        habitId: matchedHabit.id,
        habitLabel: matchedHabit.label,
        reply: `Marked habit "${matchedHabit.label}" as done for today!`
      };
    }

    const matchedTask = schedule.find((item) =>
      item.title.toLowerCase().includes(targetTitle) || targetTitle.includes(item.title.toLowerCase())
    );

    if (matchedTask) {
      return {
        type: 'COMPLETE_TASK',
        taskId: matchedTask.id,
        taskTitle: matchedTask.title,
        reply: `Great job! Marked "${matchedTask.title}" as completed.`
      };
    }
  }

  // Skip Task
  const skipMatch = lower.match(/(?:skip|drop)\s+(?:task\s+)?(.+)/i);
  if (skipMatch) {
    const targetTitle = skipMatch[1].trim();
    const hit = schedule.find((item) => item.title.toLowerCase().includes(targetTitle));
    if (hit) {
      return {
        type: 'SET_TASK_STATUS',
        taskId: hit.id,
        status: 'skipped',
        reply: `Skipped "${hit.title}" for today.`
      };
    }
  }

  // Postpone Task
  const postponeMatch = lower.match(/(?:postpone|defer|kal karunga)\s+(?:task\s+)?(.+)/i);
  if (postponeMatch && !/\bto\s+\d/i.test(lower)) {
    const targetTitle = postponeMatch[1].replace(/^(?:the\s+)?/, '').trim();
    const hit = schedule.find((item) => item.title.toLowerCase().includes(targetTitle));
    if (hit) {
      return {
        type: 'SET_TASK_STATUS',
        taskId: hit.id,
        status: 'postponed',
        reply: `Postponed "${hit.title}" to tomorrow.`
      };
    }
  }

  // ==========================================
  // 6. RESCHEDULE / MOVE TASK
  // ==========================================
  const moveMatch = lower.match(/\b(?:reschedule|move|shift|push)\s+(.+?)\s+to\s+(\d{1,2}(?::\d{2})?\s*(?:am|pm)?)/i);
  if (moveMatch) {
    const taskName = moveMatch[1].replace(/^(?:the\s+)?(?:task\s+)?/i, '').trim();
    const newTime = parseTimeExpression(moveMatch[2]);

    const hit = schedule.find((i) => i.title.toLowerCase().includes(taskName.toLowerCase()));
    if (hit && newTime) {
      if (hit.fixed) {
        return {
          type: 'CONFIRMATION_REQUIRED',
          action: 'reschedule_fixed',
          task: hit,
          newTime,
          consequences: [
            `"${hit.title}" is a designated fixed anchor.`,
            `Moving it will displace other commitments around ${formatTime12(newTime)}.`
          ],
          reply: `"${hit.title}" is marked as a fixed commitment. Are you sure you want to move it to ${formatTime12(newTime)}?`
        };
      }
      return {
        type: 'RESCHEDULE_TASK',
        taskId: hit.id,
        taskTitle: hit.title,
        newStart: newTime,
        reply: `Rescheduled "${hit.title}" to ${formatTime12(newTime)}.`
      };
    }
  }

  // ==========================================
  // 7. GOAL CREATION & MILESTONES
  // ==========================================
  const goalMatch = lower.match(/\b(?:add|create|new|set)\s+goal\s+(.+?)(?:\s+by\s+(.+))?$/i);
  if (goalMatch) {
    const goalTitle = goalMatch[1].trim();
    const targetDateStr = goalMatch[2] ? goalMatch[2].trim() : 'next month';
    return {
      type: 'CREATE_GOAL',
      title: goalTitle,
      targetDateStr,
      reply: `Created new goal: "${goalTitle}". Let us take consistent steps toward it!`
    };
  }

  // ==========================================
  // 8. ADD NEW TASK
  // ==========================================
  const addMatch = lower.match(/\b(?:add|schedule|create|insert)\s+(?:task\s+)?(.+?)\s+(?:at|for)\s+(\d{1,2}(?::\d{2})?\s*(?:am|pm)?)/i);
  if (addMatch || (lower.startsWith('add ') && parseTimeExpression(lower))) {
    const parsedTime = parseTimeExpression(lower);
    let taskTitle = 'New Activity';

    if (addMatch) {
      taskTitle = addMatch[1].replace(/^(?:a\s+)?(?:new\s+)?(?:task|session)\s*/i, '').trim();
    } else {
      taskTitle = lower
        .replace(/\b(add|schedule|task|at|tomorrow|today)\b/gi, '')
        .replace(/\b\d{1,2}(?::\d{2})?\s*(?:am|pm)?\b/gi, '')
        .trim();
    }

    if (parsedTime) {
      const startMins = timeToMinutes(parsedTime);
      const endMins = startMins + 45;
      return {
        type: 'ADD_TASK',
        task: {
          title: taskTitle.charAt(0).toUpperCase() + taskTitle.slice(1),
          start: parsedTime,
          end: minutesToTime(endMins),
          category: 'focus',
          priority: 'medium',
          fixed: false,
          status: 'pending'
        },
        reply: `Added "${taskTitle}" to your schedule at ${formatTime12(parsedTime)}.`
      };
    }
  }

  // ==========================================
  // 9. HEALTH & HABIT TRACKING COMMANDS
  // ==========================================

  // Water
  if (/\b(water|paani|pani)\b/i.test(lower) && /\b(drank|drink|log|add|had|piya)\b/i.test(lower)) {
    const numMatch = lower.match(/(\d+)\s*(?:glass|glasses|cup|cups)?/i);
    const count = numMatch ? parseInt(numMatch[1], 10) : 1;
    return {
      type: 'LOG_WATER',
      count,
      reply: `Logged ${count} glass${count > 1 ? 'es' : ''} of water. Stay hydrated!`
    };
  }

  // Sleep
  const sleepMatch = lower.match(/\bslept\s+(?:for\s+)?(\d+(?:\.\d+)?)/i) || lower.match(/log\s+(\d+(?:\.\d+)?)\s*(?:hours?|hrs?)\s*(?:of\s+)?sleep/i);
  if (sleepMatch) {
    const hrs = Number(sleepMatch[1]);
    return {
      type: 'LOG_SLEEP',
      hours: hrs,
      reply: `Logged ${hrs} hours of restful sleep.`
    };
  }

  // Steps
  const stepMatch = lower.match(/(\d[\d,]*)\s*steps/i) || lower.match(/walked\s+(\d[\d,]*)/i);
  if (stepMatch) {
    const steps = Number(stepMatch[1].replace(/,/g, ''));
    return {
      type: 'LOG_STEPS',
      steps,
      reply: `Logged ${steps.toLocaleString()} steps today.`
    };
  }

  // Mindful / Meditation
  const mindfulMatch = lower.match(/(?:meditated|mindful|meditation|breathing)\s*(?:for\s+)?(\d+)\s*(?:min|mins|minutes)?/i);
  if (mindfulMatch) {
    const mins = Number(mindfulMatch[1]);
    return {
      type: 'LOG_MINDFUL',
      minutes: mins,
      reply: `Added ${mins} mindful minutes.`
    };
  }

  // Mood
  const moodMatch = lower.match(/\b(?:mood is|i feel|feeling|i am feeling)\s+(great|good|okay|low|stressed|happy|exhausted)/i);
  if (moodMatch) {
    let rawMood = moodMatch[1].toLowerCase();
    const moodMap = { happy: 'great', exhausted: 'stressed' };
    const mapped = moodMap[rawMood] || rawMood;
    return {
      type: 'LOG_MOOD',
      mood: mapped,
      reply: `Logged your mood as ${mapped}.`
    };
  }

  // Check off specific Habit
  const habitCheckMatch = lower.match(/(?:habit|check off|completed habit|did my)\s+([a-z0-9\s]+)/i);
  if (habitCheckMatch) {
    const search = habitCheckMatch[1].trim();
    const hit = habits.find((h) => h.label.toLowerCase().includes(search));
    if (hit) {
      return {
        type: 'TOGGLE_HABIT',
        habitId: hit.id,
        habitLabel: hit.label,
        reply: `Checked off habit: "${hit.label}"!`
      };
    }
  }

  // Journal Entry via Voice
  const journalMatch = lower.match(/(?:journal|log achievement|reflection):\s*(.+)/i) || lower.match(/(?:add to journal|record win)\s+(.+)/i);
  if (journalMatch) {
    const entryText = journalMatch[1].trim();
    return {
      type: 'ADD_JOURNAL_ENTRY',
      text: entryText,
      reply: `Recorded reflection in your Daily Journal: "${entryText}".`
    };
  }

  // ==========================================
  // 10. DYNAMIC COACHING ENGINE FALLBACK
  // ==========================================
  const coachData = generateCoachResponse(text, context.language || 'en-IN');
  return {
    type: 'COACH_ADVICE',
    reply: coachData.coachMessage,
    suggestions: coachData.suggestions
  };
}
