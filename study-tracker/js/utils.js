/**
 * Utils Module - Shared utility functions
 */

/**
 * Convert Date to YYYY-MM-DD string
 */
function getDateString(date) {
    return date.toISOString().split('T')[0];
}

/**
 * Get the start of the week (Sunday) for a given date
 */
function getWeekStart(date) {
    const d = new Date(date);
    const day = d.getDay();
    d.setDate(d.getDate() - day);
    return d;
}

/**
 * Check if we're in a new month (for grace day reset)
 */
function isNewMonth(lastStoredDate) {
    if (!lastStoredDate) return true;
    const last = new Date(lastStoredDate);
    const now = new Date();
    return last.getMonth() !== now.getMonth() || last.getFullYear() !== now.getFullYear();
}

/**
 * Get current month and year display string
 */
function getMonthYearString(date) {
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

/**
 * Get formatted date display (e.g., "Monday, January 16")
 */
function getFormattedDateDisplay(date) {
    const opts = { weekday: 'long', month: 'long', day: 'numeric' };
    return date.toLocaleDateString('en-US', opts);
}

export {
    getDateString,
    getWeekStart,
    isNewMonth,
    getMonthYearString,
    getFormattedDateDisplay
};
