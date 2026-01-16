/**
 * Database Module - Handles IndexedDB operations
 * Manages daily logs, tasks, and streak data
 */

class Database {
    constructor() {
        this.dbName = 'study-tracker-db';
        this.version = 2; // Incremented to fix schema issues
        this.db = null;
    }

    /**
     * Initialize the database and create object stores
     */
    async init() {
        return new Promise((resolve, reject) => {
            const req = indexedDB.open(this.dbName, this.version);
            
            req.onerror = () => reject(req.error);
            
            req.onsuccess = () => {
                this.db = req.result;
                resolve();
            };
            
            req.onupgradeneeded = (e) => {
                const db = e.target.result;
                
                // Create daily_logs store with date index
                if (!db.objectStoreNames.contains('daily_logs')) {
                    const logsStore = db.createObjectStore('daily_logs', { keyPath: 'date' });
                    logsStore.createIndex('date', 'date', { unique: false });
                }
                
                // Create tasks store
                if (!db.objectStoreNames.contains('tasks')) {
                    db.createObjectStore('tasks', { keyPath: 'id' });
                }
                
                // Create streaks store
                if (!db.objectStoreNames.contains('streaks')) {
                    db.createObjectStore('streaks', { keyPath: 'id' });
                }
            };
        });
    }

    /**
     * Add or update a daily log entry
     */
    async addDailyLog(date, hours, notes = '') {
        return new Promise((resolve, reject) => {
            const tx = this.db.transaction('daily_logs', 'readwrite');
            const store = tx.objectStore('daily_logs');
            const log = { date, study_hours: hours, notes, updated_at: Date.now() };
            const req = store.put(log);
            
            req.onerror = () => reject(req.error);
            tx.oncomplete = () => resolve(log);
        });
    }

    /**
     * Get a daily log by date
     */
    async getDailyLog(date) {
        return new Promise((resolve, reject) => {
            const tx = this.db.transaction('daily_logs', 'readonly');
            const store = tx.objectStore('daily_logs');
            const req = store.get(date);
            
            req.onerror = () => reject(req.error);
            req.onsuccess = () => resolve(req.result);
        });
    }

    /**
     * Get all daily logs in a date range
     */
    async getDailyLogRange(startDate, endDate) {
        return new Promise((resolve, reject) => {
            const tx = this.db.transaction('daily_logs', 'readonly');
            const store = tx.objectStore('daily_logs');
            
            // Use getAllKeys instead of index for better compatibility
            const req = store.getAll();
            
            req.onerror = () => reject(req.error);
            req.onsuccess = () => {
                const allLogs = req.result;
                const filtered = allLogs.filter(log => 
                    log.date >= startDate && log.date <= endDate
                );
                resolve(filtered);
            };
        });
    }

    /**
     * Add a new task
     */
    async addTask(task) {
        return new Promise((resolve, reject) => {
            const tx = this.db.transaction('tasks', 'readwrite');
            const store = tx.objectStore('tasks');
            const req = store.add(task);
            
            req.onerror = () => reject(req.error);
            tx.oncomplete = () => resolve(task);
        });
    }

    /**
     * Update an existing task
     */
    async updateTask(id, updates) {
        const task = await this.getTask(id);
        const updated = { ...task, ...updates };
        
        return new Promise((resolve, reject) => {
            const tx = this.db.transaction('tasks', 'readwrite');
            const store = tx.objectStore('tasks');
            const req = store.put(updated);
            
            req.onerror = () => reject(req.error);
            tx.oncomplete = () => resolve(updated);
        });
    }

    /**
     * Get a task by ID
     */
    async getTask(id) {
        return new Promise((resolve, reject) => {
            const tx = this.db.transaction('tasks', 'readonly');
            const store = tx.objectStore('tasks');
            const req = store.get(id);
            
            req.onerror = () => reject(req.error);
            req.onsuccess = () => resolve(req.result);
        });
    }

    /**
     * Get all tasks
     */
    async getAllTasks() {
        return new Promise((resolve, reject) => {
            const tx = this.db.transaction('tasks', 'readonly');
            const store = tx.objectStore('tasks');
            const req = store.getAll();
            
            req.onerror = () => reject(req.error);
            req.onsuccess = () => resolve(req.result);
        });
    }

    /**
     * Delete a task by ID
     */
    async deleteTask(id) {
        return new Promise((resolve, reject) => {
            const tx = this.db.transaction('tasks', 'readwrite');
            const store = tx.objectStore('tasks');
            const req = store.delete(id);
            
            req.onerror = () => reject(req.error);
            tx.oncomplete = () => resolve();
        });
    }

    /**
     * Get current streak data
     */
    async getStreaks() {
        return new Promise((resolve, reject) => {
            const tx = this.db.transaction('streaks', 'readonly');
            const store = tx.objectStore('streaks');
            const req = store.get('current');
            
            req.onerror = () => reject(req.error);
            req.onsuccess = () => resolve(req.result || { 
                id: 'current', 
                current_streak: 0, 
                longest_streak: 0, 
                last_active: null 
            });
        });
    }

    /**
     * Update streak data
     */
    async updateStreaks(streaks) {
        return new Promise((resolve, reject) => {
            const tx = this.db.transaction('streaks', 'readwrite');
            const store = tx.objectStore('streaks');
            const req = store.put(streaks);
            
            req.onerror = () => reject(req.error);
            tx.oncomplete = () => resolve(streaks);
        });
    }

    /**
     * Clear all data (used for data reset)
     */
    async clearAllData() {
        return new Promise((resolve, reject) => {
            const tx = this.db.transaction(['daily_logs', 'tasks', 'streaks'], 'readwrite');
            
            tx.objectStore('daily_logs').clear();
            tx.objectStore('tasks').clear();
            tx.objectStore('streaks').clear();
            
            tx.onerror = () => reject(tx.error);
            tx.oncomplete = () => resolve();
        });
    }
}

export { Database };
