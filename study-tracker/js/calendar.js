/**
 * Calendar Module - Handles calendar rendering and data loading
 */

import { getDateString, getMonthYearString } from './utils.js';

class CalendarManager {
    constructor(db) {
        this.db = db;
        this.currentDate = new Date();
        this.minimumDaily = 0.5;
    }

    /**
     * Set the minimum daily target
     */
    setMinimumDaily(hours) {
        this.minimumDaily = hours;
    }

    /**
     * Render the calendar for the current month
     */
    renderCalendar() {
        const year = this.currentDate.getFullYear();
        const month = this.currentDate.getMonth();
        
        document.getElementById('calendar-month').textContent = 
            getMonthYearString(this.currentDate);

        const firstDay = new Date(year, month, 1);
        const startDate = new Date(firstDay);
        startDate.setDate(startDate.getDate() - firstDay.getDay());

        const grid = document.getElementById('calendar-grid');
        grid.innerHTML = '';

        // Render day headers
        const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        dayNames.forEach(day => {
            const header = document.createElement('div');
            header.className = 'day-name';
            header.textContent = day;
            grid.appendChild(header);
        });

        const today = new Date();
        let currentDate = new Date(startDate);

        // Render 42 days (6 weeks)
        for (let i = 0; i < 42; i++) {
            const cell = document.createElement('div');
            cell.className = 'day-cell';

            if (currentDate.getMonth() !== month) {
                cell.classList.add('other-month');
            }

            if (currentDate.toDateString() === today.toDateString()) {
                cell.classList.add('today');
            }

            const dateStr = getDateString(currentDate);
            cell.innerHTML = `
                <div class="day-number">${currentDate.getDate()}</div>
                <div class="day-check" id="check-${dateStr}">-</div>
                <div class="day-hours" id="hours-${dateStr}">-</div>
            `;

            grid.appendChild(cell);
            currentDate.setDate(currentDate.getDate() + 1);
        }

        this.loadCalendarData(month, year);
    }

    /**
     * Load daily log data for the calendar
     */
    async loadCalendarData(month, year) {
        const startDate = new Date(year, month, 1);
        const endDate = new Date(year, month + 1, 0);
        
        const logs = await this.db.getDailyLogRange(
            getDateString(startDate), 
            getDateString(endDate)
        );

        logs.forEach(log => {
            const minimumMet = log.study_hours >= this.minimumDaily;
            const checkElement = document.getElementById(`check-${log.date}`);
            const hoursElement = document.getElementById(`hours-${log.date}`);
            
            if (checkElement) {
                checkElement.textContent = minimumMet ? '✓' : '✗';
                checkElement.className = `day-check ${minimumMet ? '' : 'missed'}`;
            }
            if (hoursElement) {
                hoursElement.textContent = `${log.study_hours.toFixed(1)}h`;
            }
        });
    }

    /**
     * Go to previous month
     */
    previousMonth() {
        this.currentDate.setMonth(this.currentDate.getMonth() - 1);
        this.renderCalendar();
    }

    /**
     * Go to next month
     */
    nextMonth() {
        this.currentDate.setMonth(this.currentDate.getMonth() + 1);
        this.renderCalendar();
    }
}

export { CalendarManager };
