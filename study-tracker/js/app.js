/**
 * Main App Controller - Initializes and wires all modules together
 */

import { Database } from './database.js';
import { Timer } from './timer.js';
import { TaskManager } from './tasks.js';
import { CalendarManager } from './calendar.js';
import { ProgressManager } from './progress.js';
import { SettingsManager } from './settings.js';
import { getDateString, getWeekStart, getFormattedDateDisplay } from './utils.js';

class StudyApp {
    constructor() {
        this.db = new Database();
        this.timer = new Timer();
        this.taskManager = null;
        this.calendarManager = null;
        this.progressManager = null;
        this.settingsManager = new SettingsManager();
    }

    /**
     * Initialize the entire application
     */
    async init() {
        try {
            // Initialize database
            await this.db.init();
            
            // Initialize managers
            this.taskManager = new TaskManager(this.db);
            this.calendarManager = new CalendarManager(this.db);
            this.progressManager = new ProgressManager(this.db);
            
            // Load settings
            this.settingsManager.load();
            
            // Set goals for timer, calendar, and progress managers
            this.timer.setGoals(this.settingsManager.minimumDaily, this.settingsManager.stretchGoal);
            this.calendarManager.setMinimumDaily(this.settingsManager.minimumDaily);
            this.progressManager.setGoals(this.settingsManager.minimumDaily, this.settingsManager.stretchGoal);
            
            // Update UI
            this.updateDateDisplay();
            await this.updateHome();
            this.calendarManager.renderCalendar();
            await this.progressManager.renderProgress();
            await this.taskManager.renderTasks();
            this.checkNightReview();
            
            // Setup event listeners
            this.setupEventListeners();
            
            // Request notification permission
            if ('Notification' in window && Notification.permission === 'default') {
                Notification.requestPermission();
            }
        } catch (err) {
            console.error('Init error:', err);
            this.showNotification('Failed to initialize app', 'error');
        }
    }

    /**
     * Setup all event listeners
     */
    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.switchScreen(e.currentTarget.dataset.screen));
        });

        // Timer buttons
        document.getElementById('timer-start').addEventListener('click', () => this.timer.start());
        document.getElementById('timer-stop').addEventListener('click', () => this.timer.stop());
        document.getElementById('timer-reset').addEventListener('click', () => this.timer.reset());

        // Quick log buttons
        document.querySelectorAll('[data-quick-log]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const hours = parseFloat(e.target.dataset.quickLog);
                this.logSession(hours);
            });
        });

        // Manual log
        document.getElementById('log-manual-btn').addEventListener('click', () => this.logManualSession());

        // Calendar navigation
        document.getElementById('prev-month').addEventListener('click', () => {
            this.calendarManager.previousMonth();
        });
        document.getElementById('next-month').addEventListener('click', () => {
            this.calendarManager.nextMonth();
        });

        // Task management
        document.getElementById('add-task-btn').addEventListener('click', () => this.addTask());
        
        // Task list event delegation
        document.getElementById('tasks-list').addEventListener('change', (e) => {
            if (e.target.classList.contains('task-checkbox')) {
                this.toggleTask(e.target.dataset.taskId, e.target.checked);
            }
        });
        
        document.getElementById('tasks-list').addEventListener('click', (e) => {
            if (e.target.dataset.deleteTask) {
                this.deleteTask(e.target.dataset.deleteTask);
            }
        });

        // Settings
        document.getElementById('minimum-daily').addEventListener('change', (e) => {
            this.settingsManager.save('minimum_daily', e.target.value);
            this.timer.setGoals(this.settingsManager.minimumDaily, this.settingsManager.stretchGoal);
            this.calendarManager.setMinimumDaily(this.settingsManager.minimumDaily);
            this.progressManager.setGoals(this.settingsManager.minimumDaily, this.settingsManager.stretchGoal);
        });

        document.getElementById('stretch-goal').addEventListener('change', (e) => {
            this.settingsManager.save('stretch_goal', e.target.value);
            this.timer.setGoals(this.settingsManager.minimumDaily, this.settingsManager.stretchGoal);
            this.progressManager.setGoals(this.settingsManager.minimumDaily, this.settingsManager.stretchGoal);
        });

        document.getElementById('why-started').addEventListener('change', (e) => {
            this.settingsManager.save('why_started', e.target.value);
        });

        document.getElementById('notif-toggle').addEventListener('click', () => {
            this.settingsManager.toggleNotifications();
        });

        document.getElementById('notif-time').addEventListener('change', (e) => {
            this.settingsManager.save('notif_time', e.target.value);
        });

        document.getElementById('clear-data-btn').addEventListener('click', () => this.clearAllData());

        // Night review modal
        document.getElementById('review-yes').addEventListener('click', () => this.completeDay(true));
        document.getElementById('review-no').addEventListener('click', () => this.completeDay(false));
        document.getElementById('dismiss-review-btn').addEventListener('click', () => this.dismissNightReview());
    }

    /**
     * Switch to a different screen
     */
    switchScreen(screen) {
        // Hide all screens
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        
        // Deactivate all nav buttons
        document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
        
        // Show selected screen
        const screenEl = document.getElementById(screen);
        if (screenEl) {
            screenEl.classList.add('active');
        }
        
        // Activate clicked button
        const activeBtn = document.querySelector(`[data-screen="${screen}"]`);
        if (activeBtn) {
            activeBtn.classList.add('active');
        }
    }

    /**
     * Update home screen with current data
     */
    async updateHome() {
        const today = getDateString(new Date());
        const log = await this.db.getDailyLog(today);
        const hours = log ? log.study_hours : 0;
        const streaks = await this.db.getStreaks();
        const minimumMet = hours >= this.settingsManager.minimumDaily;

        // Update status
        document.getElementById('today-status').textContent = minimumMet ? '✓' : '○';
        document.getElementById('today-hours').textContent = `${hours.toFixed(1)}h studied`;
        document.getElementById('current-streak').textContent = streaks.current_streak;
        document.getElementById('longest-streak').textContent = streaks.longest_streak;

        // Show status message
        const statusEl = document.getElementById('status-message');
        if (minimumMet && hours > 0) {
            const messages = [
                'You showed up. That matters. 🎯',
                'You\'re building consistency. Keep it up! 💪',
                'Another day of showing up. Great work! ✨'
            ];
            statusEl.textContent = messages[Math.floor(Math.random() * messages.length)];
            statusEl.style.display = 'block';
        } else if (hours > 0 && hours < this.settingsManager.minimumDaily) {
            statusEl.textContent = `You studied ${hours.toFixed(1)}h. You're on your way! Keep going. 💪`;
            statusEl.style.display = 'block';
        } else {
            statusEl.style.display = 'none';
        }

        // Week consistency
        const weekStart = getWeekStart(new Date());
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekEnd.getDate() + 6);
        const weekLogs = await this.db.getDailyLogRange(
            getDateString(weekStart), 
            getDateString(weekEnd)
        );
        const daysConsistent = weekLogs.filter(log => log.study_hours >= this.settingsManager.minimumDaily).length;
        document.getElementById('week-consistency').textContent = `${daysConsistent}/7`;
    }

    /**
     * Log a study session
     */
    async logSession(hours, notes = '') {
        const today = getDateString(new Date());
        const existing = await this.db.getDailyLog(today);
        const totalHours = (existing ? existing.study_hours : 0) + hours;

        await this.db.addDailyLog(today, totalHours, notes);
        await this.updateStreaks();
        await this.updateHome();
        this.timer.reset();

        const momentumMessages = [
            `You logged ${hours}h. You showed up today! 🎯`,
            `${hours}h done! That's consistency. 💪`,
            `Nice work! You're building the habit. ✨`,
            `${hours}h logged! Keep that streak alive! 🔥`
        ];
        const msg = momentumMessages[Math.floor(Math.random() * momentumMessages.length)];
        this.showNotification(msg, 'success');
    }

    /**
     * Log manual session from the form
     */
    async logManualSession() {
        const hoursInput = document.getElementById('manual-hours');
        const notesInput = document.getElementById('manual-notes');
        const hours = parseFloat(hoursInput.value);
        const notes = notesInput.value;

        if (!hours || hours <= 0) {
            this.showNotification('Please enter valid hours', 'error');
            return;
        }

        try {
            await this.logSession(hours, notes);
            hoursInput.value = '';
            notesInput.value = '';
        } catch (err) {
            console.error('Log session error:', err);
            this.showNotification('Failed to log session', 'error');
        }
    }

    /**
     * Update streak calculation
     */
    async updateStreaks() {
        const today = getDateString(new Date());
        const streaks = await this.db.getStreaks();
        const log = await this.db.getDailyLog(today);

        if (!log) return;

        const minimumMet = log.study_hours >= this.settingsManager.minimumDaily;
        if (!minimumMet) return;

        const lastActive = streaks.last_active ? new Date(streaks.last_active) : new Date(today);
        const todayDate = new Date(today);
        const diff = Math.floor((todayDate - lastActive) / (1000 * 60 * 60 * 24));

        if (diff === 0) return;

        if (diff === 1) {
            streaks.current_streak++;
        } else if (diff > 1) {
            // Check if grace day available
            if (this.settingsManager.graceAvailable > 0) {
                this.settingsManager.updateGraceUsed();
            } else {
                streaks.current_streak = 1;
            }
        }

        if (streaks.current_streak > streaks.longest_streak) {
            streaks.longest_streak = streaks.current_streak;
        }

        streaks.last_active = today;
        await this.db.updateStreaks(streaks);
    }

    /**
     * Add a new task
     */
    async addTask() {
        const titleInput = document.getElementById('task-title');
        const deadlineInput = document.getElementById('task-deadline');
        const priorityInput = document.getElementById('task-priority');

        const title = titleInput.value;
        const deadline = deadlineInput.value;
        const priority = priorityInput.value;

        try {
            await this.taskManager.addTask(title, deadline, priority);
            titleInput.value = '';
            deadlineInput.value = '';
            priorityInput.value = 'medium';
            await this.taskManager.renderTasks();
            this.showNotification('Task added! Stay focused. 📌', 'success');
        } catch (err) {
            this.showNotification(err.message, 'error');
        }
    }

    /**
     * Toggle task completion
     */
    async toggleTask(id, completed) {
        try {
            await this.taskManager.toggleTask(id, completed);
            await this.taskManager.renderTasks();
        } catch (err) {
            console.error('Toggle task error:', err);
        }
    }

    /**
     * Delete a task
     */
    async deleteTask(id) {
        if (confirm('Delete this task?')) {
            try {
                await this.taskManager.deleteTask(id);
                await this.taskManager.renderTasks();
            } catch (err) {
                console.error('Delete task error:', err);
            }
        }
    }

    /**
     * Update date display
     */
    updateDateDisplay() {
        document.getElementById('date-display').textContent = getFormattedDateDisplay(new Date());
    }

    /**
     * Check if night review should be shown
     */
    checkNightReview() {
        const today = getDateString(new Date());
        const done = localStorage.getItem('night-review-done-' + today);
        
        if (!done && new Date().getHours() >= 22) {
            this.showNightReview();
        }
    }

    /**
     * Show night review modal
     */
    showNightReview() {
        document.getElementById('night-review-modal').classList.add('active');
    }

    /**
     * Dismiss night review modal
     */
    dismissNightReview() {
        document.getElementById('night-review-modal').classList.remove('active');
        const today = getDateString(new Date());
        localStorage.setItem('night-review-done-' + today, 'true');
    }

    /**
     * Complete day review
     */
    async completeDay(studied) {
        const today = getDateString(new Date());
        const log = await this.db.getDailyLog(today);
        const messageEl = document.getElementById('night-review-message');
        const reflectionEl = document.getElementById('reflection-section');

        if (studied && log && log.study_hours >= this.settingsManager.minimumDaily) {
            const streaks = await this.db.getStreaks();
            messageEl.innerHTML = `✓ You showed up today!<br>Keep the momentum! ${streaks.current_streak > 1 ? streaks.current_streak + '-day streak 🔥' : ''}`;
        } else if (!studied) {
            messageEl.innerHTML = `You didn't study today. That's okay. You have grace days. Keep trying. 💪`;
        } else {
            messageEl.innerHTML = `You studied today! Every bit counts. 🎯`;
        }

        const day = new Date().getDay();
        if (day === 0) { // Sunday
            reflectionEl.style.display = 'block';
        }
    }

    /**
     * Clear all application data
     */
    async clearAllData() {
        if (confirm('Delete all study data? This cannot be undone.')) {
            try {
                await this.db.clearAllData();
                this.settingsManager.clearAllData();
                this.timer.reset();
                await this.init();
                this.showNotification('All data cleared', 'success');
            } catch (err) {
                console.error('Clear data error:', err);
                this.showNotification('Failed to clear data', 'error');
            }
        }
    }

    /**
     * Show a notification message
     */
    showNotification(message, type = 'info') {
        const notif = document.createElement('div');
        notif.className = `notification ${type}`;
        notif.textContent = message;
        document.body.appendChild(notif);
        setTimeout(() => notif.remove(), 3000);
    }
}

// Initialize app when DOM is ready
const app = new StudyApp();
app.init();

// Export for testing purposes
export { StudyApp };
