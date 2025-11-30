/**
 * Format a date string to a readable format
 * @param {string} dateString - ISO date string or MySQL datetime string
 * @returns {string} - Formatted date string
 */
export function formatDate(dateString) {
  if (!dateString) return '';
  
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return dateString;
  
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  
  // Check if today
  if (date.toDateString() === today.toDateString()) {
    return formatTime(dateString);
  }
  
  // Check if yesterday
  if (date.toDateString() === yesterday.toDateString()) {
    return `Yesterday ${formatTime(dateString)}`;
  }
  
  // Check if this year
  if (date.getFullYear() === today.getFullYear()) {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ' ' + formatTime(dateString);
  }
  
  // Otherwise show full date
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

/**
 * Format time to 12-hour format with AM/PM
 * @param {string} timeString - Time string (HH:mm or HH:mm:ss) or full datetime
 * @returns {string} - Formatted time string
 */
export function formatTime(timeString) {
  if (!timeString) return '';
  
  let date;
  
  // Check if it's a full datetime string
  if (timeString.includes('T') || timeString.includes(' ')) {
    date = new Date(timeString);
  } else {
    // Just a time string like "14:30" or "14:30:00"
    const [hours, minutes] = timeString.split(':');
    date = new Date();
    date.setHours(parseInt(hours), parseInt(minutes), 0);
  }
  
  if (isNaN(date.getTime())) return timeString;
  
  return date.toLocaleTimeString('en-US', { 
    hour: 'numeric', 
    minute: '2-digit',
    hour12: true 
  });
}

/**
 * Format a simple date (YYYY-MM-DD) to a readable format
 * @param {string} dateString - Date string in YYYY-MM-DD format
 * @returns {string} - Formatted date string
 */
export function formatSimpleDate(dateString) {
  if (!dateString) return '';
  
  const date = new Date(dateString + 'T00:00:00');
  if (isNaN(date.getTime())) return dateString;
  
  return date.toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });
}
