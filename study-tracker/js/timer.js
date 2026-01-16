/**
 * Timer Module - Handles study timer functionality
 */

class Timer {
    constructor() {
        this.interval = null;
        this.seconds = 0;
        this.onUpdate = null;
        this.minimumDaily = 0.5;
        this.stretchGoal = 6;
    }

    /**
     * Start the timer
     */
    start() {
        if (this.interval) return;
        
        const startBtn = document.getElementById('timer-start');
        const stopBtn = document.getElementById('timer-stop');
        
        startBtn.style.display = 'none';
        stopBtn.style.display = 'block';
        
        this.interval = setInterval(() => {
            this.seconds++;
            this.update();
        }, 1000);
    }

    /**
     * Stop the timer
     */
    stop() {
        if (!this.interval) return;
        clearInterval(this.interval);
        this.interval = null;
        
        const startBtn = document.getElementById('timer-start');
        const stopBtn = document.getElementById('timer-stop');
        
        startBtn.style.display = 'block';
        stopBtn.style.display = 'none';
    }

    /**
     * Reset the timer
     */
    reset() {
        this.stop();
        this.seconds = 0;
        this.update();
    }

    /**
     * Update timer display
     */
    update() {
        const hrs = Math.floor(this.seconds / 3600);
        const mins = Math.floor((this.seconds % 3600) / 60);
        const secs = this.seconds % 60;
        
        const display = document.getElementById('timer-display');
        display.textContent = 
            `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

        const totalMinutes = Math.floor(this.seconds / 60);
        const minimumMinutes = this.minimumDaily * 60;
        
        const minimumAchieved = document.getElementById('minimum-achieved');
        if (totalMinutes >= minimumMinutes) {
            minimumAchieved.style.display = 'block';
        }

        if (this.onUpdate) this.onUpdate();
    }

    /**
     * Get total hours studied
     */
    getHours() {
        return this.seconds / 3600;
    }

    /**
     * Set minimum and stretch goal for display
     */
    setGoals(minimum, stretch) {
        this.minimumDaily = minimum;
        this.stretchGoal = stretch;
        document.getElementById('timer-min').textContent = Math.round(minimum * 60) + ' minutes';
    }
}

export { Timer };
