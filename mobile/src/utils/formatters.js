export const formatDate = (date, format = 'fr-FR') => {
  if (!date) return '';
  return new Date(date).toLocaleDateString(format);
};

export const formatDateTime = (date, format = 'fr-FR') => {
  if (!date) return '';
  return new Date(date).toLocaleString(format);
};

export const formatDaysAgo = (date) => {
  const days = Math.floor((Date.now() - new Date(date).getTime()) / (1000 * 60 * 60 * 24));
  if (days === 0) return 'Aujourd\'hui';
  if (days === 1) return 'Hier';
  if (days < 7) return `Il y a ${days} jours`;
  if (days < 30) return `Il y a ${Math.floor(days / 7)} semaines`;
  return `Il y a ${Math.floor(days / 30)} mois`;
};

export const formatTemperature = (celsius) => {
  return Math.round(celsius) + '°C';
};

export const formatHumidity = (humidity) => {
  return Math.round(humidity) + '%';
};

export const formatWindSpeed = (speed) => {
  return Math.round(speed) + ' km/h';
};

export const formatPressure = (pressure) => {
  return Math.round(pressure) + ' hPa';
};

export const formatArea = (area) => {
  return area.toFixed(2) + ' ha';
};

export const formatNumber = (number, decimals = 2) => {
  return parseFloat(number).toFixed(decimals);
};

export const formatCurrency = (amount, currency = 'MGA') => {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: currency,
  }).format(amount);
};

export const getMonthName = (monthIndex) => {
  const months = [
    'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
    'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre',
  ];
  return months[monthIndex] || '';
};

export const getDayName = (dayIndex) => {
  const days = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
  return days[dayIndex] || '';
};