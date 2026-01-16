/**
 * Progress Module - Handles weekly statistics and charts
 */

import { getDateString, getWeekStart } from './utils.js';

class ProgressManager {
    constructor(db) {
        this.db = db;
        this.minimumDaily = 0.5;
        this.stretchGoal = 6;
    }

    /**
     * Set the minimum and stretch goals
     */
    setGoals(minimum, stretch) {
        this.minimumDaily = minimum;
        this.stretchGoal = stretch;
    }

    /**
     * Render weekly consistency chart and stats
     */
    async renderProgress() {
        const weekStart = getWeekStart(new Date());
        const chart = document.getElementById('week-chart');
        chart.innerHTML = '';

        let totalWeek = 0;
        let daysConsistent = 0;

        // Generate chart for each day of the week
        for (let i = 0; i < 7; i++) {
            const date = new Date(weekStart);
            date.setDate(date.getDate() + i);
            const dateStr = getDateString(date);
            const log = await this.db.getDailyLog(dateStr);
            const hours = log ? log.study_hours : 0;
            const minimumMet = log && log.study_hours >= this.minimumDaily;
            
            if (minimumMet) daysConsistent++;
            totalWeek += hours;

            const day = date.toLocaleDateString('en-US', { weekday: 'short' });
            const barHeight = log ? Math.min((hours / this.stretchGoal) * 100, 100) : 0;

            const barDiv = document.createElement('div');
            barDiv.className = 'chart-bar';
            barDiv.innerHTML = `
                <div class="bar">
                    <div class="bar-fill" style="height: ${barHeight}%;"></div>
                </div>
                <div class="bar-label">${day}</div>
            `;
            chart.appendChild(barDiv);
        }

        // Update statistics
        document.getElementById('days-consistent').textContent = `${daysConsistent}/7`;
        document.getElementById('weekly-total').textContent = `${totalWeek.toFixed(1)}h`;
        document.getElementById('weekly-avg').textContent = `${(totalWeek / 7).toFixed(1)}h`;

        // Determine pattern message
        let pattern = 'Building momentum';
        if (daysConsistent === 0) pattern = 'Getting started';
        else if (daysConsistent === 7) pattern = 'Perfect week! 🌟';
        else if (daysConsistent >= 5) pattern = 'Strong week! 💪';
        document.getElementById('week-pattern').textContent = pattern;
    }
}

export { ProgressManager };
