# Study Tracker - Production-Ready Refactor

A clean, modular study tracking application built with vanilla JavaScript ES6 modules.

## 📁 Project Structure

```
study-tracker/
├── index.html              # Main HTML file (markup only)
├── css/
│   └── styles.css         # All application styles
├── js/
│   ├── app.js             # Main controller (initializes and wires modules)
│   ├── database.js        # IndexedDB database operations
│   ├── timer.js           # Study timer functionality
│   ├── tasks.js           # Task CRUD operations
│   ├── calendar.js        # Calendar rendering and data loading
│   ├── progress.js        # Weekly statistics and charts
│   ├── settings.js        # Settings and localStorage management
│   └── utils.js           # Shared utility functions
└── assets/                # Reserved for future assets
```

## ✨ Features

- **Study Timer**: Track study sessions with a visual timer
- **Daily Logging**: Quick log or manual entry of study hours
- **Streaks**: Build and maintain study streaks with grace day system
- **Calendar View**: Visual representation of all study sessions
- **Task Management**: Create, prioritize, and track tasks with deadlines
- **Weekly Progress**: Charts and statistics for weekly consistency
- **Settings**: Customize daily minimums, stretch goals, and notifications
- **Night Review**: End-of-day reflection modal (appears at 10 PM)
- **Grace Days**: 2 monthly passes to maintain streaks on missed days
- **Persistent Storage**: All data saved to IndexedDB and localStorage

## 🚀 How to Use

1. **Open the app**: Simply open `index.html` in any modern web browser
2. **Set your goals**: Go to Settings to set your daily minimum and stretch goal
3. **Log study time**: Use the timer or quick-log buttons on the home screen
4. **Manage tasks**: Add assignments with deadlines and priority levels
5. **Track progress**: View your weekly consistency chart and statistics
6. **Build streaks**: Study consistently to maintain your streak

## 🛠️ Technical Details

### Architecture
- **Modular Design**: Each feature is isolated in its own module
- **ES6 Modules**: Clean import/export structure for easy maintenance
- **Vanilla JS**: No frameworks - pure JavaScript for maximum compatibility
- **IndexedDB**: Reliable client-side storage for logs, tasks, and streaks
- **localStorage**: Persistent settings and grace day tracking

### Database Schema

**daily_logs**
```
{
  date: "YYYY-MM-DD" (key),
  study_hours: number,
  notes: string,
  updated_at: timestamp
}
```

**tasks**
```
{
  id: "task-{timestamp}" (key),
  title: string,
  deadline: datetime,
  priority: "low|medium|high",
  completed: boolean,
  created_at: timestamp
}
```

**streaks**
```
{
  id: "current" (key),
  current_streak: number,
  longest_streak: number,
  last_active: "YYYY-MM-DD"
}
```

### Key Classes

- **Database**: Manages IndexedDB operations
- **Timer**: Handles study timer functionality
- **TaskManager**: CRUD operations for tasks
- **CalendarManager**: Calendar rendering and data loading
- **ProgressManager**: Weekly stats and charts
- **SettingsManager**: Settings persistence and validation
- **StudyApp**: Main controller that wires everything together

## 🐛 Fixed Issues

1. **IndexedDB Index**: Fixed date index creation in `daily_logs` store
2. **switchScreen() Bug**: Removed global event dependency, now uses data attributes
3. **Syntax Errors**: Removed extra braces and fixed method signatures
4. **Grace Days UI**: Properly reset monthly and display correctly
5. **Event Listeners**: All inline JS converted to event delegation
6. **Module Exports**: Clean export/import structure prevents global variable leaks

## 🌐 Browser Compatibility

- Chrome/Edge 70+
- Firefox 67+
- Safari 12+
- Any browser supporting:
  - ES6 Modules
  - IndexedDB
  - CSS Grid

## 📝 Settings

Saved in localStorage:
- `minimum_daily`: Minimum hours to maintain streak
- `stretch_goal`: Target hours to aim for
- `notif_enabled`: Notification toggle
- `notif_time`: Daily notification time
- `why_started`: Motivation message
- `grace_used`: Grace days used this month
- `last_stored_month`: Month for grace day reset

## 🔐 Data Management

- **Clear All Data**: Clears IndexedDB and localStorage
- **Grace Days**: Reset automatically on the first of each month
- **Night Review**: Appears at 10 PM to reflect on the day
- **Notifications**: Optional daily check-in reminders

## 💡 Tips

- Set a reasonable minimum (30-60 minutes) that you can always hit
- Use quick-log buttons for fast entry
- Grace days are for emergencies - use wisely!
- The calendar shows your full month at a glance
- Weekly progress chart helps identify patterns

## 🎨 Styling

All styles are in `css/styles.css` with:
- Dark theme for reduced eye strain
- Gradient accents for visual interest
- Responsive design (mobile, tablet, desktop)
- CSS custom properties for easy theming
- Smooth animations and transitions

## 📱 Mobile Friendly

The app is fully responsive with optimized layouts for:
- Desktop (1000px+)
- Tablet (768px+)
- Mobile (480px+)

---

**Built with 💪 for consistent learning**
