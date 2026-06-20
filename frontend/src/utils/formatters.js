/**
 * Formats a number to USD currency representation
 */
export const formatCurrency = (value) => {
  if (value === undefined || value === null || isNaN(value)) {
    return '$0.00';
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(value);
};

/**
 * Formats a number to stock change percentage
 */
export const formatPercentage = (value) => {
  if (value === undefined || value === null || isNaN(value)) {
    return '0.00%';
  }
  const prefix = value > 0 ? '+' : '';
  return `${prefix}${value.toFixed(2)}%`;
};

/**
 * Formats large market cap values (e.g. Billions, Trillions)
 */
export const formatMarketCap = (value) => {
  if (value === undefined || value === null || isNaN(value)) {
    return '$0';
  }
  if (value >= 1.0e12) {
    return `${(value / 1.0e12).toFixed(2)}T`;
  }
  if (value >= 1.0e9) {
    return `${(value / 1.0e9).toFixed(2)}B`;
  }
  if (value >= 1.0e6) {
    return `${(value / 1.0e6).toFixed(2)}M`;
  }
  return value.toString();
};

/**
 * Formats ISO date string
 */
export const formatDate = (dateString, includeTime = true) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  const options = {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  };
  if (includeTime) {
    options.hour = '2-digit';
    options.minute = '2-digit';
  }
  return date.toLocaleDateString('en-US', options);
};
