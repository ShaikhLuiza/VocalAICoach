const micBtn = document.getElementById("micBtn");
const micLabel = document.getElementById("micLabel");
const statusBanner = document.getElementById("statusBanner");
const transcriptInput = document.getElementById("transcriptInput");
const applyVoiceBtn = document.getElementById("applyVoiceBtn");
const resetBtn = document.getElementById("resetBtn");
const langSelect = document.getElementById("langSelect");
const coachText = document.getElementById("coachText");
const scheduleList = document.getElementById("scheduleList");
const dashboardScheduleList = document.getElementById("dashboardScheduleList");
const historyList = document.getElementById("historyList");
const keyStatusList = document.getElementById("keyStatusList");
const pageViews = {
  dashboard: document.getElementById("dashboardView"),
  schedule: document.getElementById("scheduleView"),
  coach: document.getElementById("coachView"),
  history: document.getElementById("historyView")
};
const navLinks = document.querySelectorAll(".main-nav [data-view]");
const summaryTasks = document.getElementById("summaryTasks");
const summaryCompleted = document.getElementById("summaryCompleted");
const summaryHistory = document.getElementById("summaryHistory");
const coachSuggestions = document.getElementById("coachSuggestions");
const dashboardSuggestions = document.getElementById("dashboardSuggestions");
const dashboardCoachText = document.getElementById("dashboardCoachText");
const confirmationArea = document.getElementById("confirmationArea");
const confirmationTitle = document.getElementById("confirmationTitle");
const consequencesList = document.getElementById("consequencesList");
const confirmChangeBtn = document.getElementById("confirmChangeBtn");
const cancelChangeBtn = document.getElementById("cancelChangeBtn");

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognition = null;
let isListening = false;
const LOCAL_STATE_KEY = "vocalife-ai-state";
let appState = { schedule: [], history: [], suggestions: [], coachMessage: "", language: "en-IN", transcript: "", activeView: "dashboard", pendingConfirmation: null };
let stateLoaded = false;

function saveLocalState(state) {
  if (!stateLoaded) return;
  const snapshot = state || {};
  try {
    localStorage.setItem(LOCAL_STATE_KEY, JSON.stringify({
      schedule: snapshot.schedule || appState.schedule,
      history: snapshot.history || appState.history,
      suggestions: snapshot.suggestions || appState.suggestions,
      coachMessage: coachText.textContent,
      language: langSelect.value,
      transcript: transcriptInput.value,
      activeView: appState.activeView,
      pendingConfirmation: appState.pendingConfirmation
    }));
  } catch (error) {
    console.warn("Could not save VocaLife state locally.", error);
  }
}

function loadLocalState() {
  try {
    const saved = localStorage.getItem(LOCAL_STATE_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch (error) {
    console.warn("Could not restore VocaLife state locally.", error);
    return null;
  }
}

function applyState(state) {
  appState.schedule = Array.isArray(state.schedule) ? state.schedule : appState.schedule;
  appState.history = Array.isArray(state.history) ? state.history : appState.history;
  appState.suggestions = Array.isArray(state.suggestions) ? state.suggestions : appState.suggestions;
  if (typeof state.coachMessage === "string") coachText.textContent = state.coachMessage;
  appState.coachMessage = coachText.textContent;
  renderSchedule(appState.schedule);
  renderHistory(appState.history);
  renderSuggestions(appState.suggestions);
  if (typeof state.transcript === "string") transcriptInput.value = state.transcript;
  appState.pendingConfirmation = state.pendingConfirmation || null;
  renderConfirmation(appState.pendingConfirmation);
  if (state.language && ["en-IN", "hi-IN", "mr-IN"].includes(state.language)) {
    langSelect.value = state.language;
  }
}

function speakReply(text, lang) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang || langSelect.value || "en-IN";
  window.speechSynthesis.speak(utterance);
}

function renderSchedule(items) {
  const renderList = (list, listItems) => {
    list.innerHTML = "";
    listItems.forEach((item) => {
      const li = document.createElement("li");
      li.className = "slot-item";

      const isDeferred = item.status === "deferred_tomorrow";
      const badgeClass = item.fixed ? "tag fixed" : isDeferred ? "tag deferred" : "tag";
      const badgeLabel = item.fixed ? "Fixed Anchor" : isDeferred ? "Moved to Tomorrow" : item.priority;

      const dayOffset = item.dayOffset || 0;
      const dayLabel = dayOffset === 1 ? "Tomorrow · " : dayOffset > 1 ? `In ${dayOffset} days · ` : "";
      const details = document.createElement("div");
      const time = document.createElement("div");
      time.className = "slot-time";
      time.textContent = `${dayLabel}${item.start} – ${item.end}`;
      const title = document.createElement("div");
      title.className = "slot-title";
      title.textContent = item.title;
      const meta = document.createElement("div");
      meta.className = "slot-meta";
      meta.textContent = item.note || `Category: ${item.category} · Status: ${item.status}`;
      const badge = document.createElement("span");
      badge.className = badgeClass;
      badge.textContent = badgeLabel;
      details.append(time, title, meta);
      li.append(details, badge);
      list.appendChild(li);
    });
  };

  renderList(scheduleList, items);
  renderList(dashboardScheduleList, items.slice(0, 4));
  summaryTasks.textContent = String(items.length);
  summaryCompleted.textContent = String(items.filter((item) => item.status === "completed").length);
}

function renderHistory(items) {
  historyList.innerHTML = "";
  summaryHistory.textContent = String(items.length);
  if (!items.length) {
    historyList.innerHTML = '<li class="empty-state">No updates yet. Try the Voice Coach to adjust your day.</li>';
    return;
  }
  items.forEach((entry) => {
    const li = document.createElement("li");
    li.className = "history-item";
    const transcript = document.createElement("div");
    const strong = document.createElement("strong");
    strong.textContent = `"${entry.transcript}"`;
    const language = document.createElement("span");
    language.className = "muted";
    language.textContent = ` (${entry.language})`;
    transcript.append(strong, language);
    const summary = document.createElement("div");
    summary.className = "muted small";
    summary.textContent = entry.summary;
    li.append(transcript, summary);
    historyList.appendChild(li);
  });
}

function renderSuggestions(items) {
  const renderList = (list) => {
    list.replaceChildren();
    if (!items.length) {
      const empty = document.createElement("li");
      empty.className = "empty-state";
      empty.textContent = "Your coach's ideas will show up here after a check-in.";
      list.appendChild(empty);
      return;
    }

    items.forEach((suggestion) => {
      const item = document.createElement("li");
      item.className = "suggestion-card";

      const heading = document.createElement("h4");
      heading.textContent = suggestion.title;
      const duration = document.createElement("span");
      duration.className = "suggestion-duration";
      duration.textContent = suggestion.duration;
      const detail = document.createElement("p");
      detail.textContent = suggestion.detail;

      item.append(heading, duration, detail);
      list.appendChild(item);
    });
  };

  renderList(coachSuggestions);
  renderList(dashboardSuggestions);
  dashboardCoachText.textContent = appState.coachMessage || "Tell your coach how the day is going to get a few realistic options.";
}

function renderConfirmation(data) {
  if (!data) {
    confirmationArea.hidden = true;
    consequencesList.replaceChildren();
    return;
  }

  confirmationArea.hidden = false;
  confirmationTitle.textContent = data.coachMessage;
  consequencesList.replaceChildren();
  data.consequences.forEach((consequence) => {
    const item = document.createElement("li");
    item.textContent = consequence;
    consequencesList.appendChild(item);
  });
}

function renderKeyStatus(keys) {
  if (!keys) return;
  keyStatusList.innerHTML = `
    <div><dt>Local Voice & Engine</dt><dd>${keys.localEngine}</dd></div>
    <div><dt>VOICE_PROVIDER_KEY</dt><dd>${keys.voiceProviderKey}</dd></div>
    <div><dt>LLM_COACH_KEY</dt><dd>${keys.llmCoachKey}</dd></div>
  `;
}

async function loadState() {
  const res = await fetch("/api/state");
  const data = await res.json();
  appState.schedule = data.schedule;
  appState.history = data.history;
  appState.suggestions = data.history[0]?.suggestions || [];
  renderSchedule(appState.schedule);
  renderHistory(appState.history);
  renderKeyStatus(data.keys);
  renderSuggestions(appState.suggestions);

  const savedState = loadLocalState();
  if (savedState) {
    applyState(savedState);
  }

  const hashView = window.location.hash.slice(1);
  const initialView = pageViews[hashView] ? hashView : (savedState?.activeView || "dashboard");
  stateLoaded = true;
  showView(initialView);
}

function showView(view) {
  if (!pageViews[view]) view = "dashboard";
  Object.entries(pageViews).forEach(([name, section]) => {
    section.hidden = name !== view;
  });
  navLinks.forEach((link) => {
    if (link.dataset.view === view) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });
  appState.activeView = view;
  saveLocalState();
}

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    showView(link.dataset.view);
  });
});

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", () => {
    const view = link.getAttribute("href").slice(1);
    if (pageViews[view]) showView(view);
  });
});

window.addEventListener("hashchange", () => {
  const view = window.location.hash.slice(1);
  if (pageViews[view]) showView(view);
});

async function submitTranscript(transcript, explicitLang, confirm = false) {
  const text = (transcript || "").trim();
  if (!text) {
    statusBanner.textContent = "Please speak a command or enter a voice phrase first.";
    return;
  }

  statusBanner.textContent = "Thinking it through with you...";
  const res = await fetch("/api/voice-recalibrate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      transcript: text,
      language: explicitLang || langSelect.value,
      confirm
    })
  });

  const data = await res.json();
  if (!res.ok) {
    statusBanner.textContent = data.error || "Could not get coaching ideas.";
    return;
  }

  coachText.textContent = data.coachMessage;
  if (data.confirmationRequired) {
    appState.pendingConfirmation = {
      transcript: text,
      language: data.language,
      coachMessage: data.coachMessage,
      consequences: data.consequences
    };
    renderConfirmation(appState.pendingConfirmation);
    statusBanner.textContent = "Review the consequences, then confirm or keep your current plan.";
  } else {
    appState.pendingConfirmation = null;
    renderConfirmation(null);
    statusBanner.textContent = data.actionType.startsWith("task_")
      ? `Your plan was updated (${data.language}).`
      : data.actionType === "needs_clarification"
        ? "I need one more detail before changing your plan."
        : `Your coach has a few ideas (${data.language}).`;
  }
  appState.schedule = data.schedule;
  appState.history = data.history;
  appState.coachMessage = data.coachMessage;
  appState.suggestions = data.suggestions || [];
  renderSchedule(data.schedule);
  renderHistory(data.history);
  renderSuggestions(appState.suggestions);
  renderKeyStatus(data.keys);
  saveLocalState(data);
  speakReply(data.coachMessage, data.language);
}

if (SpeechRecognition) {
  recognition = new SpeechRecognition();
  recognition.continuous = false;
  recognition.interimResults = false;

  recognition.onstart = () => {
    isListening = true;
    micBtn.classList.add("listening");
    micLabel.textContent = "Listening...";
    statusBanner.textContent = `Listening in ${langSelect.value}... Tell me how things are going.`;
  };

  recognition.onresult = (event) => {
    const spoken = event.results[0][0].transcript;
    transcriptInput.value = spoken;
    submitTranscript(spoken, langSelect.value);
  };

  recognition.onerror = (event) => {
    statusBanner.textContent = `Speech recognition notice: ${event.error}. You can also tap a preset or type to test.`;
  };

  recognition.onend = () => {
    isListening = false;
    micBtn.classList.remove("listening");
    micLabel.textContent = "Start Speaking";
  };
} else {
  statusBanner.textContent = "Voice input is unavailable in this browser; you can type your check-in below.";
}

micBtn.addEventListener("click", () => {
  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }

  if (!recognition) {
    transcriptInput.focus();
    return;
  }
  if (isListening) {
    recognition.stop();
  } else {
    recognition.lang = langSelect.value;
    recognition.start();
  }
});

applyVoiceBtn.addEventListener("click", () => {
  submitTranscript(transcriptInput.value, langSelect.value);
});

confirmChangeBtn.addEventListener("click", () => {
  if (!appState.pendingConfirmation) return;
  const pending = appState.pendingConfirmation;
  submitTranscript(pending.transcript, pending.language, true);
});

cancelChangeBtn.addEventListener("click", () => {
  appState.pendingConfirmation = null;
  renderConfirmation(null);
  statusBanner.textContent = "No changes made. Your current plan is unchanged.";
  saveLocalState();
});

transcriptInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    submitTranscript(transcriptInput.value, langSelect.value);
  }
});

transcriptInput.addEventListener("input", () => saveLocalState());
langSelect.addEventListener("change", () => saveLocalState());

resetBtn.addEventListener("click", async () => {
  const res = await fetch("/api/reset", { method: "POST" });
  const data = await res.json();
  statusBanner.textContent = "Your day plan is back to its starting point.";
  appState.schedule = data.schedule;
  appState.history = data.history;
  appState.coachMessage = "";
  appState.suggestions = [];
  appState.pendingConfirmation = null;
  coachText.textContent = "Share how your day is going, and we will find a manageable next step.";
  renderSchedule(data.schedule);
  renderHistory(data.history);
  renderSuggestions(appState.suggestions);
  renderConfirmation(null);
  renderKeyStatus(data.keys);
  saveLocalState(data);
});

document.querySelectorAll(".chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    const phrase = chip.getAttribute("data-text");
    const chipLang = chip.getAttribute("data-lang");
    if (chipLang) langSelect.value = chipLang;
    transcriptInput.value = phrase;
    submitTranscript(phrase, chipLang);
  });
});

loadState();
