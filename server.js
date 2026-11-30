const express = require("express");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

const distDir = path.join(__dirname, "dist");
const staticDir = fs.existsSync(distDir) ? distDir : path.join(__dirname, "public");
app.use(express.static(staticDir));

function getKeyStatus() {
  const voiceKey = (process.env.VOICE_PROVIDER_KEY || "").trim();
  const llmKey = (process.env.LLM_COACH_KEY || "").trim();
  return {
    voiceProviderKey: voiceKey ? "configured" : "key not set",
    llmCoachKey: llmKey ? "configured" : "key not set",
    localEngine: "active (zero-key mode)"
  };
}

function createDefaultSchedule() {
  return [
    {
      id: "blk-1",
      start: "08:00",
      end: "09:00",
      title: "Morning Walk & Hydration",
      category: "wellness",
      priority: "medium",
      fixed: false,
      status: "completed"
    },
    {
      id: "blk-2",
      start: "09:30",
      end: "11:30",
      title: "Core Deep Work Block",
      category: "focus",
      priority: "high",
      fixed: false,
      status: "scheduled"
    },
    {
      id: "blk-3",
      start: "12:00",
      end: "13:00",
      title: "Lunch & Family Check-in",
      category: "life",
      priority: "high",
      fixed: true,
      status: "scheduled"
    },
    {
      id: "blk-4",
      start: "14:00",
      end: "16:00",
      title: "Skill Practice & Study Sprint",
      category: "growth",
      priority: "medium",
      fixed: false,
      status: "scheduled"
    },
    {
      id: "blk-5",
      start: "17:30",
      end: "18:30",
      title: "Errands & Grocery / Market",
      category: "errands",
      priority: "low",
      fixed: false,
      status: "scheduled"
    },
    {
      id: "blk-6",
      start: "20:00",
      end: "21:00",
      title: "Evening Wind-Down & Reflection",
      category: "wellness",
      priority: "medium",
      fixed: false,
      status: "scheduled"
    }
  ];
}

let currentSchedule = createDefaultSchedule();
let historyLog = [
  {
    timestamp: new Date().toISOString(),
    transcript: "Initial baseline schedule loaded",
    language: "en-IN",
    summary: "6 blocks active with fixed 12:00-13:00 anchor."
  }
];

function toMinutes(hhmm) {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

function toHHMM(totalMins) {
  const clamped = Math.max(360, Math.min(22 * 60 + 30, totalMins));
  const h = String(Math.floor(clamped / 60)).padStart(2, "0");
  const m = String(clamped % 60).padStart(2, "0");
  return `${h}:${m}`;
}

function detectLanguage(text, requestedLang) {
  if (requestedLang === "hi-IN" || requestedLang === "mr-IN") {
    return requestedLang;
  }
  if (/[\u0900-\u097F]/.test(text)) {
    if (/(आहे|करा|माझा|उद्या|सकाळी|वेळ|तुमचा|आणि)/.test(text)) return "mr-IN";
    return "hi-IN";
  }
  if (/\b(aaj|ajj|bahot|bahut|baki|kaise|nahi|nahin|jaunga|jaungi|paunga|paungi|karna|krlo|padh|din|thaka|thaki|hai|ho|mera|meri)\b/i.test(text)) {
    return "hi-IN";
  }
  if (requestedLang === "en-IN") return requestedLang;
  return "en-IN";
}

function extractDurationMinutes(text) {
  const hourMatch = text.match(/(\d+(?:\.\d+)?)\s*(?:hour|hr|hrs|घंटे|तास)/i);
  if (hourMatch) return Math.round(parseFloat(hourMatch[1]) * 60);

  const minMatch = text.match(/(\d+)\s*(?:min|mins|minute|minutes|मिनट|मिनिट)/i);
  if (minMatch) return parseInt(minMatch[1], 10);

  if (/(delayed|late|stuck|traffic|tired|exhausted|देरी|लेट|थक|उशीर)/i.test(text)) {
    return 60;
  }
  return 45;
}

function parseScheduledTask(text) {
  const isTaskRequest = /\b(add|create|insert|schedule)\b/i.test(text)
    && !/\b(reschedule|postpone|remove|delete|cancel|shift|move)\b/i.test(text);
  if (!isTaskRequest) return null;

  const timeMatch = text.match(/\b(?:at\s*)?(\d{1,2})(?:[:.](\d{2}))?\s*(a\.?m\.?|p\.?m\.?)\b/i)
    || text.match(/\b(?:at\s*)?([01]?\d|2[0-3])(?::([0-5]\d))?\b/i);
  if (!timeMatch) return null;

  let hour = parseInt(timeMatch[1], 10);
  const minute = timeMatch[2] ? parseInt(timeMatch[2], 10) : 0;
  const meridiem = timeMatch[3]?.toLowerCase().replace(/\./g, "");

  if (meridiem === "pm" && hour < 12) hour += 12;
  if (meridiem === "am" && hour === 12) hour = 0;

  const nameMatch = text.match(/(?:by the name of|by name|named|called)\s+([^.!?]+?)(?:\s+(?:for|at)\s+\d|[.!?]|$)/i);
  const directNameMatch = text.match(/(?:add|create|insert|schedule)\s+(?:a\s+)?(?:new\s+)?(?:task|session|appointment|meeting)?\s*(.+?)\s+(?:at|for)\s+\d/i);
  const fallbackNameMatch = text.match(/(?:add|create|insert|schedule)\s+(?:a\s+)?(?:new\s+)?(?:task|session)?\s*(.+?)(?:\s+at\s+\d|[.!?]|$)/i);
  let title = nameMatch
    ? nameMatch[1].trim()
    : directNameMatch
      ? directNameMatch[1].trim()
      : fallbackNameMatch
        ? fallbackNameMatch[1].trim()
        : "Scheduled Task";
  title = title
    .replace(/^(?:a\s+)?(?:new\s+)?(?:task|session)\s*/i, "")
    .replace(/\b(?:for\s+\d+(?:\.\d+)?\s*(?:hour|hr|hrs|minutes?|mins?)|at\s+.+)$/i, "")
    .trim();

  return {
    startMins: hour * 60 + minute,
    title: title || "Scheduled Task",
    durationMins: extractDurationMinutes(text)
  };
}

function parseClockTimes(text) {
  const matches = [];
  const clockPattern = /\b(?:at|from|to|between)\s*(\d{1,2})(?::([0-5]\d))?\s*(a\.?m\.?|p\.?m\.?)?(?=\b|$)/gi;
  for (const match of text.matchAll(clockPattern)) {
    let hour = parseInt(match[1], 10);
    const minute = parseInt(match[2] || "0", 10);
    const meridiem = (match[3] || "").toLowerCase().replace(/\./g, "");
    if (meridiem === "pm" && hour < 12) hour += 12;
    if (meridiem === "am" && hour === 12) hour = 0;
    if (hour < 24) matches.push(hour * 60 + minute);
  }
  return [...new Set(matches)];
}

function findTaskInCommand(text) {
  const words = text.toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
  const ignored = new Set([
    "a", "an", "the", "my", "please", "task", "block", "appointment", "session",
    "add", "create", "insert", "schedule", "reschedule", "move", "shift", "change",
    "remove", "delete", "cancel", "postpone", "defer", "tomorrow", "today", "day",
    "days", "for", "by", "from", "to", "at", "on", "in", "am", "pm", "baje",
    "kal", "parso", "din", "dinon", "ko", "ka", "ki", "ke", "mera", "meri"
  ]);
  const candidates = currentSchedule.map((block) => {
    const titleWords = (block.title.toLowerCase().match(/[\p{L}\p{N}]+/gu) || [])
      .filter((word) => !ignored.has(word));
    const matched = titleWords.filter((word) => words.includes(word));
    return { block, score: matched.length / Math.max(titleWords.length, 1), matched: matched.length };
  }).filter((candidate) => candidate.matched > 0)
    .sort((a, b) => b.score - a.score || b.matched - a.matched);
  return candidates[0]?.block || null;
}

function findConflicts(startMins, endMins, exceptId) {
  return currentSchedule.filter((block) => {
    if (block.id === exceptId || block.status === "deferred_tomorrow" || block.status === "completed") return false;
    const dayOffset = block.dayOffset || 0;
    if (dayOffset !== 0) return false;
    return startMins < toMinutes(block.end) && endMins > toMinutes(block.start);
  });
}

function manageTaskCommand(text, lang, confirmed) {
  const lower = text.toLowerCase();
  const addIntent = /\b(add|create|insert|schedule)\b/i.test(text)
    && !/\b(reschedule|postpone|remove|delete|cancel|shift|move)\b/i.test(text);
  const removeIntent = /\b(remove|delete|cancel)\b|^\s*(?:please\s+)?skip\b|हटाओ|हटा दो|रद्द|निकालो/i.test(text);
  const postponeIntent = /\b(postpone|defer|tomorrow|day after tomorrow)\b|कल|परसों|aaj nahi|kal kar/i.test(text);
  const moveIntent = /\b(reschedule|shift|move|change|push)\b|समय बदल|आगे करो|बदलना/i.test(text);
  if (!addIntent && !removeIntent && !postponeIntent && !moveIntent) return null;

  const finish = (actionType, coachMessage, suggestions = [], confirmationRequired = false, consequences = [], proposal = null) => ({
    actionType,
    coachMessage,
    suggestions,
    confirmationRequired,
    consequences,
    proposal,
    schedule: currentSchedule
  });

  if (addIntent) {
    const task = parseScheduledTask(text);
    if (!task) {
      return finish("needs_clarification", lang === "hi-IN"
        ? "Kaunsa task add karna hai, aur kis time ya kitni der ke liye? Bataoge toh main plan mein jod dunga."
        : "What would you like to add, and when or for how long? Tell me the task and a time, and I can add it to your day.");
    }

    const existing = currentSchedule.find((block) =>
      block.title.toLowerCase() === task.title.toLowerCase() && (block.dayOffset || 0) === 0
    );
    if (existing) {
      return finish("needs_clarification", `"${existing.title}" is already in your plan. Do you want to add another one?`);
    }

    const endMins = task.startMins + task.durationMins;
    const conflicts = findConflicts(task.startMins, endMins);
    const fixedConflicts = conflicts.filter((block) => block.fixed);
    const plan = {
      type: "add",
      title: task.title,
      startMins: task.startMins,
      durationMins: task.durationMins
    };
    if (fixedConflicts.length && !confirmed) {
      return finish("confirm_task_change",
        `Adding "${task.title}" at ${toHHMM(task.startMins)} would overlap a fixed commitment.`,
        [], true,
        fixedConflicts.map((block) => `It overlaps the fixed commitment "${block.title}" (${block.start}–${block.end}).`)
          .concat(["Confirm only if you want to keep both commitments at the same time."]),
        plan);
    }

    const inserted = {
      id: `blk-task-${Date.now()}`,
      start: toHHMM(task.startMins),
      end: toHHMM(endMins),
      title: task.title.charAt(0).toUpperCase() + task.title.slice(1),
      category: "task",
      priority: "medium",
      fixed: false,
      status: "scheduled",
      note: conflicts.length ? `Added with ${conflicts.length} overlapping plan item(s)` : "Added from your request"
    };
    currentSchedule.push(inserted);
    currentSchedule.sort((a, b) => (a.dayOffset || 0) - (b.dayOffset || 0) || toMinutes(a.start) - toMinutes(b.start));
    const impact = conflicts.length
      ? ` It overlaps ${conflicts.map((block) => `"${block.title}"`).join(", ")}; review those plans.`
      : "";
    return finish("task_added", `Added "${inserted.title}" at ${inserted.start} for ${task.durationMins} minutes.${impact}`);
  }

  const target = findTaskInCommand(text);
  if (!target) {
    return finish("needs_clarification", lang === "hi-IN"
      ? "Kaunsa task badalna hai? Task ka naam likho, jaise “reading ko kal postpone karo”."
      : "Which task should I change? Include its name, for example “postpone reading until tomorrow.”");
  }

  let action;
  let newStart = toMinutes(target.start);
  let newEnd = toMinutes(target.end);
  let newDayOffset = target.dayOffset || 0;
  let postponedByDays = 0;
  let proposalMessage = "";
  let consequenceDetails = [];

  if (removeIntent) {
    action = "remove";
    proposalMessage = `Remove "${target.title}" from your plan?`;
    consequenceDetails = target.fixed
      ? [`This is a fixed commitment (${target.start}–${target.end}); removing it may affect the people or plans anchored to it.`, "I will leave it in place unless you confirm."]
      : [`This removes the block from today's plan. Any goal linked to it may need another time.`, "I will leave it in place unless you confirm."];
  } else if (postponeIntent) {
    action = "postpone";
    const dayMatch = lower.match(/(?:by|for)\s+(\d+|one|two|three)\s+(?:days?|din|दिनों?)|(\d+|one|two|three)\s+(?:days?|din|दिनों?)\s+(?:later|from now)/i);
    const dayCount = dayMatch ? ({ one: 1, two: 2, three: 3 }[dayMatch[1] || dayMatch[2]] || parseInt(dayMatch[1] || dayMatch[2], 10)) : 0;
    postponedByDays = dayCount;
    if (/\bday after tomorrow\b|\bparso\b|परसों/i.test(lower)) newDayOffset = 2;
    else if (dayCount) newDayOffset += dayCount;
    else newDayOffset = 1;
    newDayOffset = Math.min(newDayOffset, 30);
    proposalMessage = `Postpone "${target.title}" by ${newDayOffset - (target.dayOffset || 0)} day(s)?`;
    consequenceDetails = [`This delays the task but keeps its duration.`, `If it supports a deadline or a habit streak, you may want a short version today or a catch-up time.`, "I will leave it in place unless you confirm."];
  } else {
    action = "reschedule";
    const relativeShift = lower.match(/\b(?:by|with)\s+(\d+)\s*(minutes?|mins?|hours?|hrs?)\b/i);
    const clocks = parseClockTimes(text);
    if (relativeShift && /\bshift\b/i.test(lower)) {
      let delta = parseInt(relativeShift[1], 10);
      if (/hour|hr/i.test(relativeShift[2])) delta *= 60;
      if (/\b(earlier|back|before)\b/i.test(lower)) delta *= -1;
      newStart += delta;
      newEnd += delta;
    } else if (clocks.length >= 4 && /\bfrom\b/i.test(lower)) {
      newStart = clocks[clocks.length - 2];
      newEnd = clocks[clocks.length - 1];
    } else if (clocks.length >= 2 && /\bfrom\b/i.test(lower)) {
      const duration = Math.max(15, newEnd - newStart);
      newStart = clocks[1];
      newEnd = newStart + duration;
    } else if (clocks.length >= 1) {
      const duration = Math.max(30, newEnd - newStart);
      newStart = clocks[clocks.length - 1];
      newEnd = newStart + duration;
    } else {
      return finish("needs_clarification", `What time should "${target.title}" move to? You can say “move ${target.title} to 4 pm”.`);
    }
    newStart = Math.max(360, Math.min(22 * 60, newStart));
    newEnd = Math.max(newStart + 15, Math.min(22 * 60 + 30, newEnd));
    const conflicts = findConflicts(newStart, newEnd, target.id);
    const fixedConflicts = conflicts.filter((block) => block.fixed);
    proposalMessage = `Move "${target.title}" to ${toHHMM(newStart)}–${toHHMM(newEnd)}?`;
    consequenceDetails = [];
    if (target.fixed) {
      consequenceDetails.push(`"${target.title}" is a fixed anchor. Moving it can affect the people or plans that rely on ${target.start}–${target.end}.`);
    }
    if (conflicts.length) {
      consequenceDetails.push(`The new time overlaps ${conflicts.map((block) => `"${block.title}"${block.fixed ? " (fixed)" : ""}`).join(", ")}.`);
    }
    consequenceDetails.push("I will leave the current time unchanged unless you confirm.");
    if ((target.fixed || fixedConflicts.length) && !confirmed) {
      return finish("confirm_task_change", proposalMessage, [], true, consequenceDetails);
    }
    if (conflicts.length && !confirmed) {
      return finish("confirm_task_change", proposalMessage, [], true, consequenceDetails);
    }
  }

  if (target.fixed && !confirmed) {
    return finish("confirm_task_change", proposalMessage, [], true, consequenceDetails);
  }

  if (action === "remove") {
    currentSchedule = currentSchedule.filter((block) => block.id !== target.id);
    return finish("task_removed", `Removed "${target.title}" from your plan. If it supports a longer-term goal, we can find another small way to keep that goal moving.`);
  }
  if (action === "postpone") {
    const previousDayOffset = target.dayOffset || 0;
    target.dayOffset = newDayOffset;
    target.note = postponedByDays
      ? `Postponed by ${newDayOffset - previousDayOffset} day(s) at your request`
      : `Moved to ${newDayOffset === 1 ? "tomorrow" : "the day after tomorrow"} at your request`;
    target.status = "scheduled";
    currentSchedule.sort((a, b) => (a.dayOffset || 0) - (b.dayOffset || 0) || toMinutes(a.start) - toMinutes(b.start));
    const when = newDayOffset === 1 ? "tomorrow" : `in ${newDayOffset} days`;
    return finish("task_postponed", `Moved "${target.title}" to ${when}. Check that this still leaves enough time before any deadline.`);
  }

  target.start = toHHMM(newStart);
  target.end = toHHMM(newEnd);
  target.dayOffset = newDayOffset;
  target.note = "Time updated at your request";
  currentSchedule.sort((a, b) => (a.dayOffset || 0) - (b.dayOffset || 0) || toMinutes(a.start) - toMinutes(b.start));
  return finish("task_rescheduled", `Moved "${target.title}" to ${target.start}–${target.end}. Check any commitments that depend on the old time.`);
}

function applyExplicitScheduleRequest(transcript, lang) {
  const cleanText = transcript.trim();
  const lower = cleanText.toLowerCase();
  const durationMins = extractDurationMinutes(cleanText);

  const isFatigue = /(tired|burnout|overwhelmed|sleepy|headache|थक|नींद|दमलो|त्रास)/i.test(cleanText);
  const isUrgentTask = /(urgent|call|client|exam|doctor|meeting|जरूरी|अर्जेंट|महत्त्वाचे|तातडी|कॉल)/i.test(cleanText);
  const isDelay = /(late|delayed|traffic|stuck|postpone|shift|देरी|लेट|उशीर|पुढे)/i.test(cleanText);

  let coachMessage = "";
  let actionType = "recalibrate";

  const scheduledTask = parseScheduledTask(cleanText);
  if (scheduledTask) {
    actionType = "add_scheduled_task";
    const endMins = scheduledTask.startMins + scheduledTask.durationMins;
    const insertedBlock = {
      id: `blk-task-${Date.now()}`,
      start: toHHMM(scheduledTask.startMins),
      end: toHHMM(endMins),
      title: scheduledTask.title.charAt(0).toUpperCase() + scheduledTask.title.slice(1),
      category: "task",
      priority: "medium",
      fixed: false,
      status: "scheduled",
      note: "Added from voice command"
    };

    currentSchedule = currentSchedule.map((block) => {
      if (block.status === "completed" || block.fixed) return block;
      const startM = toMinutes(block.start);
      if (startM >= scheduledTask.startMins) {
        const dur = toMinutes(block.end) - startM;
        const shiftedStart = startM + scheduledTask.durationMins;
        return {
          ...block,
          start: toHHMM(shiftedStart),
          end: toHHMM(shiftedStart + dur),
          note: `Shifted by +${scheduledTask.durationMins}m for scheduled task`
        };
      }
      return block;
    });
    currentSchedule.push(insertedBlock);
    currentSchedule.sort((a, b) => toMinutes(a.start) - toMinutes(b.start));

    coachMessage = `Added "${insertedBlock.title}" at ${insertedBlock.start} for ${scheduledTask.durationMins} minutes. Non-fixed blocks after that time were shifted.`;
  } else if (isFatigue) {
    actionType = "energy_recovery";
    currentSchedule = currentSchedule.map((block) => {
      if (block.status === "completed" || block.fixed) return block;
      if (block.priority === "low") {
        return { ...block, status: "deferred_tomorrow", note: "Deferred to protect recovery" };
      }
      if (block.priority === "medium") {
        const startM = toMinutes(block.start) + 30;
        const dur = Math.max(30, toMinutes(block.end) - toMinutes(block.start) - 15);
        return {
          ...block,
          start: toHHMM(startM),
          end: toHHMM(startM + dur),
          note: "Shortened & shifted for energy recovery"
        };
      }
      return block;
    });

    if (lang === "hi-IN") {
      coachMessage = `आपकी थकान को देखते हुए कम ज़रूरी काम कल के लिए टाल दिए गए हैं और अगले सत्र को ${durationMins} मिनट के लिए हल्का किया गया है।`;
    } else if (lang === "mr-IN") {
      coachMessage = `तुमचा थकवा लक्षात घेऊन कमी महत्त्वाची कामे उद्यासाठी पुढे ढकलली आहेत आणि पुढील सत्रात विश्रांतीचा वेळ जोडला आहे।`;
    } else {
      coachMessage = `I hear that you are feeling stretched. Low-priority tasks were moved to tomorrow, and non-fixed blocks were paced out to protect your energy.`;
    }
  } else if (isUrgentTask) {
    actionType = "insert_priority";
    const newTaskTitle = cleanText.length > 52 ? `${cleanText.slice(0, 49)}...` : cleanText;
    const nextSlotStart = 11 * 60 + 30;
    const insertedBlock = {
      id: `blk-voice-${Date.now()}`,
      start: toHHMM(nextSlotStart),
      end: toHHMM(nextSlotStart + durationMins),
      title: `Voice Priority: ${newTaskTitle}`,
      category: "priority",
      priority: "high",
      fixed: false,
      status: "scheduled",
      note: "Inserted via voice command"
    };

    currentSchedule = currentSchedule.map((block) => {
      if (block.status === "completed" || block.fixed) return block;
      const startM = toMinutes(block.start);
      if (startM >= nextSlotStart) {
        const dur = toMinutes(block.end) - startM;
        const shiftedStart = startM + durationMins;
        if (shiftedStart >= 21 * 60 && block.priority === "low") {
          return { ...block, status: "deferred_tomorrow", note: "Moved to tomorrow due to priority slot" };
        }
        return {
          ...block,
          start: toHHMM(shiftedStart),
          end: toHHMM(shiftedStart + dur),
          note: `Shifted by +${durationMins}m for voice priority`
        };
      }
      return block;
    });

    currentSchedule.push(insertedBlock);
    currentSchedule.sort((a, b) => toMinutes(a.start) - toMinutes(b.start));

    if (lang === "hi-IN") {
      coachMessage = `आपकी प्राथमिकता को ${durationMins} मिनट के स्लॉट में जोड़ दिया गया है और बाकी नॉन-फिक्स्ड समय अपने आप समायोजित कर दिया गया है।`;
    } else if (lang === "mr-IN") {
      coachMessage = `तुमचे प्राधान्य ${durationMins} मिनिटांच्या वेळेत समाविष्ट केले आहे आणि उर्वरित वेळापत्रक आपोआप जुळवले आहे।`;
    } else {
      coachMessage = `Added a ${durationMins}-minute priority slot and shifted non-fixed blocks downstream while keeping fixed anchors intact.`;
    }
  } else {
    actionType = isDelay ? "shift_delay" : "recalibrate";
    currentSchedule = currentSchedule.map((block) => {
      if (block.status === "completed" || block.fixed) return block;
      const startM = toMinutes(block.start);
      const dur = toMinutes(block.end) - startM;
      const shiftedStart = startM + durationMins;
      if (shiftedStart >= 21 * 60 && block.priority === "low") {
        return { ...block, status: "deferred_tomorrow", note: "Deferred past evening cutoff" };
      }
      return {
        ...block,
        start: toHHMM(shiftedStart),
        end: toHHMM(shiftedStart + dur),
        note: `Recalibrated by +${durationMins}m`
      };
    });

    if (lang === "hi-IN") {
      coachMessage = `शेड्यूल को ${durationMins} मिनट आगे बढ़ाकर री-कैलिब्रेट कर दिया गया है। फिक्स्ड समय सुरक्षित हैं।`;
    } else if (lang === "mr-IN") {
      coachMessage = `वेळापत्रक ${durationMins} मिनिटांनी पुढे सरकवून पुन्हा जुळवले आहे. निश्चित वेळा तशाच ठेवल्या आहेत.`;
    } else {
      coachMessage = `Recalibrated remaining non-fixed blocks by +${durationMins} minutes. Fixed commitments stayed locked.`;
    }
  }

  return {
    actionType,
    durationMins,
    coachMessage,
    lower
  };
}

function createCoachingResponse(transcript, lang) {
  const cleanText = transcript.trim();
  const lower = cleanText.toLowerCase();
  const scheduledTask = parseScheduledTask(cleanText);
  if (scheduledTask) {
    return applyExplicitScheduleRequest(cleanText, lang);
  }

  const isHectic = /(hectic|overwhelm|too much|busy|long day|exhaust|tired|burnout|thak|bahot|bahut|ajj|aaj|baki|manage|थक|थका|थकी|व्यस्त|तनाव|बहुत|आज|बाकी)/i.test(cleanText);
  const asksAboutTasks = /(task|काम|कामों|pending|baki|बाकी|manage|manage|finish|complete|करूं|करना)/i.test(cleanText);
  const mentionsStudy = /(study|topic|chapter|exam|revision|summary|पढ़|पढ़ाई|अध्याय|विषय|सारांश)/i.test(cleanText);
  const mentionsMovement = /(gym|workout|exercise|व्यायाम|जिम|कसरत)/i.test(cleanText);
  const mentionsGymProgress = /(?:last|past|for|pichle|pichhle|पिछले|लगातार).{0,16}(?:10|ten|दस).{0,16}(?:day|din|दिन|gym|workout|जिम)|(?:10|ten|दस)\s*(?:days|din|दिन)/i.test(cleanText);
  const asksAboutSkippingStudy = /(?:if|agar|aaj).{0,40}(?:study|padh|पढ़).{0,40}(?:not|don't|dont|skip|nahi|nahin|नहीं|नही)|(?:don't|dont|not|nahi|nahin|नहीं|नही).{0,35}(?:study|padhai|पढ़ाई)|(?:study|padhai|पढ़ाई).{0,35}(?:skip|miss|nahi|nahin|नहीं|नही)/i.test(cleanText);
  const suggestions = [];

  if (isHectic || asksAboutTasks) {
    suggestions.push({
      title: lang === "hi-IN" ? "Sirf ek zaroori kaam chuno" : "Choose one must-do",
      detail: lang === "hi-IN"
        ? "Jo kaam aaj sach mein zaroori hai, us par 15 minute focus karo. Baaki ko kal ke liye park karna bhi plan ka hissa hai."
        : "Pick the one thing that truly needs attention today and give it 15 focused minutes. Moving the rest to tomorrow is a valid plan.",
      duration: "15 min",
      category: "focus"
    });
  }

  if (isHectic || asksAboutTasks || mentionsStudy) {
    suggestions.push({
      title: lang === "hi-IN" ? "10-min topic recap" : "A 10-minute topic recap",
      detail: lang === "hi-IN"
        ? "Jo topic sabse important hai uski short summary padho, aur bas 3 key points note karo. Aaj ke liye itna kaafi hai."
        : "Read a short summary of the most important topic and note just three key points. That is enough progress for tonight.",
      duration: "10 min",
      category: "learning"
    });
  }

  if (mentionsMovement || isHectic) {
    suggestions.push({
      title: lang === "hi-IN" ? "Gym miss ho toh 20-min home reset" : "If the gym won't happen, try 20 minutes at home",
      detail: mentionsGymProgress
        ? (lang === "hi-IN"
          ? "10 din ki mehnat ek rest day se khatam nahi hoti. Agar daily streak track karte ho toh streak ruk sakti hai, lekin recovery bhi progress ka hissa hai. Chaaho toh halki walk ya stretching kar lo."
          : "Ten days of effort are not erased by one rest day. A daily streak may pause if you track one, but recovery is part of sustainable progress. A gentle walk or stretch is an optional low-effort way to keep the habit.")
        : lang === "hi-IN"
          ? "3 easy rounds: squats, wall push-ups, glute bridges aur brisk march. Energy kam ho toh isse light walk ya stretching bana do."
          : "Try three comfortable rounds of squats, wall push-ups, glute bridges, and brisk marching. If your energy is low, swap it for a gentle walk or stretching.",
      duration: "20 min",
      category: "movement"
    });
  }

  if (asksAboutSkippingStudy) {
    suggestions.push({
      title: lang === "hi-IN" ? "Padhai ka momentum halka sa banaye rakho" : "Keep a little study momentum",
      detail: lang === "hi-IN"
        ? "Ek din padhai miss hone se progress khatam nahi hoti, lekin deadline paas ho ya topic agle lesson ka base ho toh delay ka asar ho sakta hai. Aaj 10 minute active recall karo; exam date bataoge toh impact zyada sahi se samjha paunga."
        : "One missed study day usually does not erase progress, but the impact depends on your deadline and whether this topic is a prerequisite. Try 10 minutes of active recall today; share the exam date for a more specific catch-up plan.",
      duration: "10 min",
      category: "learning"
    });
  }

  if (suggestions.length === 0) {
    suggestions.push({
      title: lang === "hi-IN" ? "Ek chhota next step" : "Start with one small next step",
      detail: lang === "hi-IN"
        ? "Mujhe batao abhi sabse zyada pressure kis cheez ka hai—kaam, padhai, ya energy? Phir hum milkar simple option choose karenge."
        : "Tell me what feels heaviest right now—work, study, or low energy—and we can choose a manageable next step together.",
      duration: "Your pace",
      category: "check-in"
    });
  }

  let coachMessage;
  if (lang === "hi-IN" && asksAboutSkippingStudy) {
    coachMessage = "Ek din miss hone se tumhari saari padhai bekaar nahi hoti. Asar deadline, syllabus aur topic ke importance par depend karta hai. Aaj ek chhota recap continuity bana sakta hai—exam ya deadline kab hai?";
  } else if (lang === "hi-IN" && mentionsGymProgress) {
    coachMessage = "Pichhle 10 din ki consistency ek rest day se erase nahi hoti. Daily streak track karte ho toh woh pause ho sakti hai, par body ko recovery dena bhi training ka hissa hai. Aaj energy ho toh light movement choose karo; warna bina guilt rest lo.";
  } else if (asksAboutSkippingStudy) {
    coachMessage = "One missed study day does not erase what you have learned. The real impact depends on your deadline, workload, and whether this topic is needed for the next one. A short 10-minute recap can protect momentum; when is your exam or deadline?";
  } else if (mentionsGymProgress) {
    coachMessage = "Ten days of effort are not erased by one rest day. If you track a daily streak it may pause, but recovery is part of sustainable training. Choose light movement only if it feels good; otherwise rest without guilt.";
  } else if (lang === "hi-IN" && isHectic) {
    coachMessage = "Samajh raha hoon—hectic din ke baad sab kuch aaj hi khatam karna zaroori nahi. Pehle ek must-do chuno; baaki kal tak park kar sakte ho. Neeche kuch chhote options hain. Kaunsa task sabse urgent hai, aur kis topic ki summary padhni hai?";
  } else if (lang === "hi-IN") {
    coachMessage = "Chalo isse manageable banate hain. Neeche kuch chhote, practical options hain—jo tumhari energy aur priorities ke hisaab se sahi lage, wahi choose karo.";
  } else if (lang === "mr-IN" && isHectic) {
    coachMessage = "धावपळीचा दिवस झाला असेल तर आज सगळेच पूर्ण करणे गरजेचे नाही. आधी एक महत्त्वाचे काम निवडा; बाकी उद्यासाठी ठेवू शकता. खाली काही छोटे पर्याय दिले आहेत.";
  } else if (lang === "mr-IN") {
    coachMessage = "हे सोपे करून पाहूया. तुमची ऊर्जा आणि प्राधान्यांनुसार खालीलपैकी एक छोटा पर्याय निवडा.";
  } else if (isHectic) {
    coachMessage = "That sounds like a lot for one day. You do not have to finish everything tonight: choose one genuine must-do and let the rest wait. Here are a few small options—what is the one task that matters most?";
  } else {
    coachMessage = "Let's make this manageable. Here are a few practical options; choose the one that best fits your energy and priorities.";
  }

  return {
    actionType: "coaching_suggestions",
    durationMins: 0,
    coachMessage,
    suggestions,
    lower
  };
}

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    app: "VocaLife AI",
    theme: "Everyday access for all",
    keys: getKeyStatus()
  });
});

app.get("/api/state", (req, res) => {
  res.json({
    schedule: currentSchedule,
    history: historyLog,
    keys: getKeyStatus()
  });
});

app.post("/api/voice-recalibrate", (req, res) => {
  const { transcript, language, confirm } = req.body || {};
  if (!transcript || !String(transcript).trim()) {
    return res.status(400).json({ error: "Transcript is required for voice recalibration." });
  }

  const detectedLang = detectLanguage(String(transcript), language);
  const commandResult = manageTaskCommand(String(transcript), detectedLang, confirm === true);
  const result = commandResult || createCoachingResponse(String(transcript), detectedLang);

  const entry = {
    timestamp: new Date().toISOString(),
    transcript: String(transcript).trim(),
    language: detectedLang,
    summary: result.coachMessage,
    suggestions: result.suggestions || [],
    consequences: result.consequences || []
  };
  historyLog = [entry, ...historyLog].slice(0, 15);

  return res.json({
    language: detectedLang,
    actionType: result.actionType,
    durationMins: result.durationMins,
    coachMessage: result.coachMessage,
    suggestions: result.suggestions || [],
    confirmationRequired: result.confirmationRequired || false,
    consequences: result.consequences || [],
    proposal: result.proposal || null,
    schedule: currentSchedule,
    history: historyLog,
    keys: getKeyStatus()
  });
});

app.post("/api/reset", (req, res) => {
  currentSchedule = createDefaultSchedule();
  historyLog = [
    {
      timestamp: new Date().toISOString(),
      transcript: "Schedule reset to baseline",
      language: "en-IN",
      summary: "Restored default 6-block schedule."
    }
  ];
  res.json({
    schedule: currentSchedule,
    history: historyLog,
    keys: getKeyStatus()
  });
});

app.get("*", (req, res, next) => {
  if (req.path.startsWith("/api")) return next();
  const indexFile = path.join(staticDir, "index.html");
  if (fs.existsSync(indexFile)) {
    return res.sendFile(indexFile);
  }
  next();
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`VocaLife AI prototype listening on http://localhost:${PORT}`);
});
