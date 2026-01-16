/**
 * Tasks Module - Handles task CRUD operations and display
 */

class TaskManager {
    constructor(db) {
        this.db = db;
    }

    /**
     * Add a new task
     */
    async addTask(title, deadline, priority) {
        if (!title || !deadline) {
            throw new Error('Please fill all fields');
        }

        const task = {
            id: `task-${Date.now()}`,
            title,
            deadline,
            priority,
            completed: false,
            created_at: Date.now()
        };

        await this.db.addTask(task);
        return task;
    }

    /**
     * Toggle task completion status
     */
    async toggleTask(id, completed) {
        await this.db.updateTask(id, { completed });
    }

    /**
     * Delete a task
     */
    async deleteTask(id) {
        await this.db.deleteTask(id);
    }

    /**
     * Get all tasks sorted by deadline
     */
    async getAllTasks() {
        const tasks = await this.db.getAllTasks();
        return tasks.sort((a, b) => new Date(a.deadline) - new Date(b.deadline));
    }

    /**
     * Get formatted deadline text
     */
    getDeadlineText(deadline) {
        const deadlineDate = new Date(deadline);
        const timeLeft = deadlineDate - new Date();
        const daysLeft = Math.ceil(timeLeft / (1000 * 60 * 60 * 24));

        if (daysLeft < 0) return `⏰ Overdue by ${Math.abs(daysLeft)} day(s)`;
        if (daysLeft === 0) return '⚠️ Due today';
        if (daysLeft === 1) return '📍 Due tomorrow';
        return `📅 Due in ${daysLeft} days`;
    }

    /**
     * Render all tasks to the DOM
     */
    async renderTasks() {
        const tasks = await this.getAllTasks();
        const container = document.getElementById('tasks-list');
        const emptyEl = document.getElementById('tasks-empty');

        container.innerHTML = '';

        if (tasks.length === 0) {
            emptyEl.style.display = 'block';
            return;
        }

        emptyEl.style.display = 'none';

        tasks.forEach(task => {
            const item = document.createElement('div');
            item.className = `task-item ${task.completed ? 'completed' : ''}`;
            
            const deadlineText = this.getDeadlineText(task.deadline);

            item.innerHTML = `
                <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''} data-task-id="${task.id}">
                <div class="task-content">
                    <div class="task-title">${this.escapeHtml(task.title)}</div>
                    <div class="task-deadline">${deadlineText}</div>
                    <span class="task-priority ${task.priority}">${task.priority.toUpperCase()}</span>
                </div>
                <div class="task-actions">
                    <button class="btn btn-sm btn-secondary" data-delete-task="${task.id}">✕</button>
                </div>
            `;
            container.appendChild(item);
        });
    }

    /**
     * Escape HTML to prevent XSS
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

export { TaskManager };
