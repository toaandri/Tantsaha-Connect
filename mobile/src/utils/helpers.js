export const calculateDaysElapsed = (startDate) => {
  const diff = Date.now() - new Date(startDate).getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
};

export const calculateDaysRemaining = (endDate) => {
  const diff = new Date(endDate).getTime() - Date.now();
  const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
  return days > 0 ? days : 0;
};

export const getGrowthPercentage = (statut) => {
  const percentages = {
    semis: 0,
    croissance: 25,
    floraison: 50,
    maturite: 75,
    recolte: 100,
    termine: 100,
  };
  return percentages[statut] || 0;
};

export const getColorForStatut = (statut) => {
  const colors = {
    semis: '#FF9800',
    croissance: '#90EE90',
    floraison: '#FFD700',
    maturite: '#FF6347',
    recolte: '#4CAF50',
    termine: '#999999',
  };
  return colors[statut] || '#999999';
};

export const isPlantingDate = (date) => {
  return new Date(date) <= new Date();
};

export const isFutureDate = (date) => {
  return new Date(date) > new Date();
};

export const isPastDate = (date) => {
  return new Date(date) < new Date();
};

export const getDaysBetween = (startDate, endDate) => {
  const diff = new Date(endDate).getTime() - new Date(startDate).getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
};

export const getWeatherAdvice = (temperature, humidity, windSpeed) => {
  const advice = [];

  if (temperature > 35) {
    advice.push('⚠️ Température très élevée - Arroser régulièrement');
  } else if (temperature < 10) {
    advice.push('❄️ Température basse - Protéger les plantes');
  }

  if (humidity > 80) {
    advice.push('💧 Humidité élevée - Risque de maladie');
  } else if (humidity < 30) {
    advice.push('🌡️ Humidité basse - Augmenter l\'arrosage');
  }

  if (windSpeed > 30) {
    advice.push('🌪️ Vent fort - Renforcer le tuteurage');
  }

  return advice.length > 0 ? advice : ['✅ Conditions favorables'];
};

export const getLocationString = (latitude, longitude) => {
  if (!latitude || !longitude) return '';
  return `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
};

export const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return (R * c).toFixed(2);
};