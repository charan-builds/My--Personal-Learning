/**
 * Settings Module - Handles settings persistence and UI
 */

import { isNewMonth } from './utils.js';

class SettingsManager {
    constructor() {
        this.minimumDaily = 0.5;
        this.stretchGoal = 6;
        this.notificationsEnabled = true;
        this.graceUsedThisMonth = 0;
        this.graceAvailable = 2;
        this.whyStarted = '';
        this.notifTime = '23:00';
    }

    /**
     * Load settings from localStorage
     */
    load() {
        this.minimumDaily = parseFloat(localStorage.getItem('minimum_daily') || '0.5');
        this.stretchGoal = parseInt(localStorage.getItem('stretch_goal') || '6');
        this.notificationsEnabled = localStorage.getItem('notif_enabled') !== 'false';
        this.whyStarted = localStorage.getItem('why_started') || '';
        this.notifTime = localStorage.getItem('notif_time') || '23:00';
        
        // Check if month has changed (grace days reset monthly)
        const lastStoredMonth = localStorage.getItem('last_stored_month');
        if (isNewMonth(lastStoredMonth)) {
            this.graceUsedThisMonth = 0;
            this.graceAvailable = 2;
            localStorage.setItem('last_stored_month', new Date().toISOString());
        } else {
            this.graceUsedThisMonth = parseInt(localStorage.getItem('grace_used') || '0');
            this.graceAvailable = Math.max(0, 2 - this.graceUsedThisMonth);
        }

        this.updateUI();
    }

    /**
     * Save a specific setting
     */
    save(key, value) {
        localStorage.setItem(key, value);
        
        // Update internal state
        if (key === 'minimum_daily') {
            this.minimumDaily = parseFloat(value);
        } else if (key === 'stretch_goal') {
            this.stretchGoal = parseInt(value);
        } else if (key === 'notif_enabled') {
            this.notificationsEnabled = value !== 'false';
        } else if (key === 'why_started') {
            this.whyStarted = value;
        } else if (key === 'notif_time') {
            this.notifTime = value;
        }
        
        this.updateUI();
    }

    /**
     * Update grace days used
     */
    updateGraceUsed() {
        this.graceUsedThisMonth++;
        this.graceAvailable--;
        localStorage.setItem('grace_used', this.graceUsedThisMonth);
        this.updateUI();
    }

    /**
     * Update the UI with current settings
     */
    updateUI() {
        document.getElementById('minimum-daily').value = this.minimumDaily;
        document.getElementById('stretch-goal').value = this.stretchGoal;
        document.getElementById('why-started').value = this.whyStarted;
        document.getElementById('notif-time').value = this.notifTime;
        document.getElementById('grace-remaining').textContent = `${this.graceAvailable}/2`;
        
        const toggle = document.getElementById('notif-toggle');
        if (this.notificationsEnabled) {
            toggle.classList.add('on');
        } else {
            toggle.classList.remove('on');
        }
    }

    /**
     * Toggle notifications
     */
    toggleNotifications() {
        this.notificationsEnabled = !this.notificationsEnabled;
        localStorage.setItem('notif_enabled', this.notificationsEnabled);
        this.updateUI();
    }

    /**
     * Get the "why I started" message
     */
    getWhyStarted() {
        return this.whyStarted;
    }

    /**
     * Clear all stored data
     */
    clearAllData() {
        localStorage.clear();
        this.minimumDaily = 0.5;
        this.stretchGoal = 6;
        this.notificationsEnabled = true;
        this.graceUsedThisMonth = 0;
        this.graceAvailable = 2;
        this.whyStarted = '';
        this.notifTime = '23:00';
        this.updateUI();
    }
}

export { SettingsManager };
