// Utility helper functions

/**
 * Format date to readable string
 */
export const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

/**
 * Truncate text with ellipsis
 */
export const truncateText = (text, maxLength = 100) => {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};

/**
 * Get difficulty color
 */
export const getDifficultyColor = (difficulty) => {
  const colors = {
    Easy: '#28a745',
    Medium: '#ffc107',
    Hard: '#dc3545'
  };
  return colors[difficulty] || '#6c757d';
};

/**
 * Validate SQL query format (basic client-side check)
 */
export const isValidSQLQuery = (query) => {
  if (!query || !query.trim()) return false;
  const trimmed = query.trim().toUpperCase();
  return trimmed.startsWith('SELECT');
};

