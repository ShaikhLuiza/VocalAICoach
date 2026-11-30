# VocaLife AI – redesigned UI (v2)

    npm install
    npm run build
    npm start        # http://localhost:3000
(or `npm start` + `npm run dev` for live development at http://localhost:5173)

## Login (hard-coded demo user, no sign-up)
- ID: coach@vocalife.ai
- Password: Vocalife@123

All data for this user (schedule, history, tracker, done tasks, view style, timer) is kept in localStorage.

## Pages (after login)
Dashboard, My Day (timeline chart + tasks by category), Tracker (mood, water, sleep, steps, mindful minutes,
habits with streaks, focus timer, 7-day chart, progress per category), Voice Coach, Activity.

## Voice commands (mic button bottom-right on every page, or type in the dock)
"open my schedule / dashboard / tracker / coach / activity", "compact view", "interactive view",
"midnight mode", "I drank water", "slept 7 hours", "8000 steps", "meditated 10 minutes", "I feel good",
"start 25 minute focus timer", "mark morning walk done".
Anything else goes to the original coach engine (server.js), unchanged.
