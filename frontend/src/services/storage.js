export const sauvegarderToken = (token) => {
  if (token) {
    localStorage.setItem('token', token);
  } else {
    localStorage.removeItem('token');
  }
};

export const obtenirToken = () => {
  return localStorage.getItem('token');
};

export const supprimerToken = () => {
  localStorage.removeItem('token');
};

// ============================================
// UTILISATEUR
// ============================================

export const sauvegarderUtilisateur = (utilisateur) => {
  if (utilisateur) {
    localStorage.setItem('utilisateur', JSON.stringify(utilisateur));
  } else {
    localStorage.removeItem('utilisateur');
  }
};

export const obtenirUtilisateur = () => {
  const utilisateur = localStorage.getItem('utilisateur');
  return utilisateur ? JSON.parse(utilisateur) : null;
};

// ============================================
// CULTURES (Cache local)
// ============================================

export const sauvegarderCultures = (cultures) => {
  if (cultures) {
    localStorage.setItem('cultures', JSON.stringify(cultures));
  }
};

export const obtenirCultures = () => {
  const cultures = localStorage.getItem('cultures');
  return cultures ? JSON.parse(cultures) : [];
};

// ============================================
// OBSERVATIONS (Cache local)
// ============================================

export const sauvegarderObservations = (observations) => {
  if (observations) {
    localStorage.setItem('observations', JSON.stringify(observations));
  }
};

export const obtenirObservations = () => {
  const observations = localStorage.getItem('observations');
  return observations ? JSON.parse(observations) : [];
};

// ============================================
// FILE D'ATTENTE OFFLINE
// ============================================

export const ajouterTacheOffline = (tache) => {
  const taches = obtenirTachesOffline();
  taches.push({
    ...tache,
    id: Date.now(), // ID temporaire
    dateCreation: new Date().toISOString(),
  });
  localStorage.setItem('tachesOffline', JSON.stringify(taches));
};

export const obtenirTachesOffline = () => {
  const taches = localStorage.getItem('tachesOffline');
  return taches ? JSON.parse(taches) : [];
};

export const supprimerTacheOffline = (id) => {
  const taches = obtenirTachesOffline();
  const tachesFiltrées = taches.filter((t) => t.id !== id);
  localStorage.setItem('tachesOffline', JSON.stringify(tachesFiltrées));
};

export const viderTachesOffline = () => {
  localStorage.removeItem('tachesOffline');
};

// ============================================
// PRÉFÉRENCES
// ============================================

export const sauvegarderLangue = (langue) => {
  localStorage.setItem('langue', langue);
};

export const obtenirLangue = () => {
  return localStorage.getItem('langue') || 'mg';
};

// ============================================
// LOCALISATION (pour météo)
// ============================================

export const sauvegarderLocalisation = (latitude, longitude, region) => {
  localStorage.setItem(
    'localisation',
    JSON.stringify({ latitude, longitude, region })
  );
};

export const obtenirLocalisation = () => {
  const loc = localStorage.getItem('localisation');
  return loc ? JSON.parse(loc) : null;
};

// ============================================
// CACHE GÉNÉRAL
// ============================================

export const sauvegarderEnCache = (cle, valeur, minutesExpiration = 60) => {
  const donnees = {
    valeur,
    timestamp: Date.now(),
    expiration: Date.now() + minutesExpiration * 60 * 1000,
  };
  localStorage.setItem(`cache_${cle}`, JSON.stringify(donnees));
};

export const obtenirDuCache = (cle) => {
  const donnees = localStorage.getItem(`cache_${cle}`);
  if (!donnees) return null;

  const { valeur, expiration } = JSON.parse(donnees);
  if (Date.now() > expiration) {
    localStorage.removeItem(`cache_${cle}`);
    return null;
  }

  return valeur;
};

// ============================================
// VIDER TOUT LE STOCKAGE
// ============================================

export const viderToutLeLesstorage = () => {
  localStorage.clear();
};
