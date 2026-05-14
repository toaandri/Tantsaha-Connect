export const validateEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
};

export const validatePassword = (password) => {
  return password && password.length >= 6;
};

export const validatePasswordMatch = (password, confirmation) => {
  return password === confirmation;
};

export const validateFieldNotEmpty = (field) => {
  return field && field.trim().length > 0;
};

export const validatePhoneNumber = (phone) => {
  const regex = /^[0-9+\-\s()]{7,}$/;
  return regex.test(phone);
};

export const validateDate = (dateString) => {
  const date = new Date(dateString);
  return date instanceof Date && !isNaN(date);
};

export const validateNumber = (number) => {
  return !isNaN(parseFloat(number)) && isFinite(number);
};

export const validateCoordinates = (latitude, longitude) => {
  const lat = parseFloat(latitude);
  const lon = parseFloat(longitude);
  return (
    lat >= -90 && lat <= 90 &&
    lon >= -180 && lon <= 180
  );
};

export const getErrorMessage = (field, error) => {
  const messages = {
    email: 'Email invalide',
    password: 'Le mot de passe doit contenir au moins 6 caractères',
    passwordMatch: 'Les mots de passe ne correspondent pas',
    required: `${field} est requis`,
    phone: 'Numéro de téléphone invalide',
    date: 'Date invalide',
    number: 'Nombre invalide',
    coordinates: 'Coordonnées invalides',
  };
  return messages[error] || 'Erreur de validation';
};