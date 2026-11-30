# VocaLife AI – Upgraded Zero-Key Local Architecture

VocaLife AI is a voice-first life coach, daily planner, goal manager, and dynamic schedule recovery system designed for everyday access for all.

**Zero External AI APIs**: Operates 100% locally using standard browser Web Speech APIs (Speech Recognition & Speech Synthesis) and pure JavaScript rule engines. No Gemini API, no OpenAI API, and no paid services are required.

---

## 🚀 Key Features Implemented

1. **First-Time Onboarding Flow (`/onboarding`)**:
   - 4-step guided onboarding collecting name, occupation, lifestyle/routine, wake-up & sleep times, working hours anchor, goal preferences, and notification rules.
   - Automatically generates a personalized, zero-conflict daily schedule upon completion.

2. **Full Voice Profile & Dashboard Controls**:
   - Update every detail of your profile by voice or text:
     - *Name*: `"My name is Rahul"`, `"Change my name to Aarav"`
     - *Occupation*: `"I am a Designer"`, `"Change occupation to Senior Engineer"`
     - *Wake-Up Time*: `"I wake up at 6:30 am"`, `"Set wake up time to 7 am"`
     - *Bedtime / Sleep*: `"I sleep at 11 pm"`, `"Set bedtime to 10:30 pm"`
     - *Working Hours*: `"My work hours are 9 am to 5 pm"`, `"Work starts at 9 am"`
     - *Daily Routine*: `"My daily routine is morning exercise and coding sprints"`
   - Track wellness metrics and habits by voice:
     - *Water*: `"I drank 2 glasses of water"`, `"Log water"`
     - *Sleep*: `"I slept 8 hours"`
     - *Steps*: `"Walked 6000 steps"`, `"Log 8000 steps"`
     - *Mindfulness*: `"Meditated for 15 minutes"`
     - *Mood*: `"I feel great"`, `"Feeling stressed"`
     - *Habits*: `"Mark habit morning walk as done"`, `"Check off reading"`
     - *Journal*: `"Journal: Shipped project milestone on time"`

3. **Streamlined, Uncluttered Navigation Bar**:
   - Top navbar focused on **5 core primary tabs**:
     1. **Dashboard**
     2. **Planner** (My Day)
     3. **Goals**
     4. **Tracker**
     5. **Coach**
   - Elegant **"More" popover** provides quick access to secondary views without cluttering the screen:
     - 📖 Daily Journal
     - 📊 Weekly Performance Report
     - ⚡ Activity History & Coach Logs
     - ⚙️ Settings & Profile Backup
     - 🧭 Recalibrate Rhythm (Onboarding)

4. **Dynamic Empathetic Coach Engine**:
   - Replaced static fallback with contextual, empathetic coaching for hectic days, stress, study sessions, gym/workout recovery, procrastination, positive wins, and evening transitions.
   - Generates contextual, actionable step-by-step suggestions (e.g. *"Choose one must-do (15 min)"*, *"10-minute topic recap"*, *"20-minute movement reset"*, *"2-Minute micro-start"*).
   - Multilingual support for English, Hindi (`hi-IN`), and Marathi (`mr-IN`).
   - Every exchange, coach response, and generated recommendation is logged in `Activity History` and persisted in `localStorage`.

5. **Intelligent Daily Planner (`/schedule`)**:
   - Generates conflict-free daily schedules based on user rhythm, fixed commitments (work, meals), breaks, and goal practice blocks.
   - Overlap prevention algorithm prevents flexible blocks from clashing with fixed anchors.
   - Interactive timeline and categorized block views with compact and interactive toggles.

6. **Goal Management (`/goals`)**:
   - Create, edit, track, and delete goals with deadlines, categories, and milestone checklists.
   - Real-time milestone progress tracking with automatic completion percentage recalculation.
   - Direct "Schedule Practice Block" button to allocate time for active goals in the daily planner.

7. **Habit Tracker & Streaks (`/tracker`)**:
   - Daily habit check-ins with multi-day streak calculation across historical records.
   - Custom habit creation across wellness, growth, focus, and life categories.
   - 7-day weekly consistency visualizer and wellness steppers (water, sleep, steps, mindfulness, mood).

8. **Advanced Task Management**:
   - Support for 4 distinct task statuses: `completed`, `pending`, `skipped`, and `postponed`.
   - Records actual completion timestamps and maintains historical completion logs.

9. **Schedule Recovery Engine**:
   - Detects missed or overdue tasks and finds conflict-free open gap intervals between fixed commitments.
   - Prompts with a confirmation modal detailing schedule consequences before changes are committed.

10. **Daily Journal & Reflections (`/journal`)**:
    - Daily journaling for capturing achievements, friction/challenges, key reflections, and mood.
    - Historical reflection archive with quick review and deletion controls.

11. **Notifications, Snooze & Quiet Hours**:
    - Notifications for morning briefings, upcoming task reminders (15m before), habit check-ins, and evening reviews.
    - Built-in 10-minute snooze button, quiet hours suppression (default 10:30 PM to 07:00 AM), and in-app toast fallbacks.

12. **Weekly Performance Report (`/weekly-report`)**:
    - Generated from actual recorded user logs: completed achievements, incomplete tasks review, and 7-day consistency bars.
    - Actionable rule-based coaching suggestions (praise, adjustments, warnings, and tips).
    - Print / Export PDF button.

---

## 🛠️ Quick Start & Setup Instructions

### Prerequisites
- Node.js (v18 or higher recommended)
- Modern web browser (Chrome, Edge, Brave, or Safari with Web Speech support)

### Installation & Build
```bash
# Install dependencies
npm install

# Build production bundle
npm run build
```

### Running the Application

```bash
# Option 1: Express Server (Frontend + Local Backend)
npm start
# Opens at http://localhost:3000

# Option 2: Vite Development Server
npm run dev
# Opens at http://localhost:5173
```

---

## 🔑 Demo Account Credentials
- **Email:** `coach@vocalife.ai`
- **Password:** `Vocalife@123`
*(Or click "Fill these in" on the login screen for instant demo access)*
"# VocalAI" 
