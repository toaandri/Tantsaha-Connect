import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { meteo } from '../services/api';
import { obtenirUtilisateur } from '../services/storage';
import '../styles/Meteo.css';

export default function Meteo() {
  const navigate = useNavigate();
  const utilisateur = obtenirUtilisateur();
  const [meteoActuelle, setMeteoActuelle] = useState(null);
  const [previsions, setPrevisions] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');

  const iconeMeteo = {
    Clear: '☀️',
    Clouds: '☁️',
    Rain: '🌧️',
    Drizzle: '🌦️',
    Thunderstorm: '⛈️',
    Snow: '❄️',
    Mist: '🌫️',
  };

  const recomandationCouleur = {
    optimal: '#27ae60',
    warning: '#f39c12',
    alert: '#e74c3c',
    normal: '#3498db',
  };

  useEffect(() => {
    const chargerMeteo = async () => {
      try {
        // Coordonnées Antananarivo par défaut
        const lat = -18.8792;
        const lon = 47.5079;
        const region = utilisateur?.region || 'Antananarivo';

        // Météo actuelle
        const met = await meteo.obtenirActuelle(lat, lon, region);
        setMeteoActuelle(met);

        // Prévisions
        try {
          const prev = await meteo.obtenirPrevisions(lat, lon, 10);
          setPrevisions(prev?.forecast || []);
        } catch (e) {
          console.error('Erreur prévisions:', e);
        }
      } catch (err) {
        setErreur('Erreur chargement météo');
      } finally {
        setChargement(false);
      }
    };

    chargerMeteo();
  }, [utilisateur]);

  if (chargement) {
    return (
      <div className="page-meteo">
        <div className="chargement">
          <i className="fas fa-spinner fa-spin"></i>
          <p>Chargement météo...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-meteo">
      {/* En-tête */}
      <div className="en-tete">
        <button onClick={() => navigate('/tableau-de-bord')} className="bouton-retour">
          <i className="fas fa-arrow-left"></i>
        </button>
        <h1>
          <i className="fas fa-cloud-sun"></i>    Ny toetry ny andro
        </h1>
      </div>

      {/* Météo actuelle */}
      {meteoActuelle && (
        <div className="card-meteo-actuelle">
          <h2>Androany </h2>
          <div className="meteo-grande">
            <div className="icone-grande">
              {iconeMeteo[meteoActuelle.mainWeather] || '🌤️'}
            </div>
            <div className="infos-temp">
              <div className="temperature">
                {Math.round(meteoActuelle.currentTemp)}°C
              </div>
              <p className="description">{meteoActuelle.description}</p>
              <p className="ressenti">
                <i className="fas fa-thermometer"></i> Fahatsapan'ny andro :{' '}
                {Math.round(meteoActuelle.feelsLike)}°C
              </p>
            </div>
          </div>

          {/* Recommandation */}
          {meteoActuelle.recommendation && (
            <div
              className="recommandation"
              style={{
                backgroundColor: recomandationCouleur[meteoActuelle.recommendation.level],
              }}
            >
              <i className={meteoActuelle.recommendation.icon}></i>
              <p>{meteoActuelle.recommendation.text}</p>
            </div>
          )}

          {/* Détails */}
          <div className="details-meteo">
            <div className="detail">
              <i className="fas fa-tint"></i>
              <div>
                <span className="label">Fahamadon'ny tany:</span>
                <span className="valeur">{meteoActuelle.humidity}%</span>
              </div>
            </div>
            <div className="detail">
              <i className="fas fa-wind"></i>
              <div>
                <span className="label">Herin'ny rivotra</span>
                <span className="valeur">{meteoActuelle.windSpeed} km/h</span>
              </div>
            </div>
            <div className="detail">
              <i className="fas fa-cloud"></i>
              <div>
                <span className="label">Abetsaky ny rahoana eny amin'ny lanitra:</span>
                <span className="valeur">{meteoActuelle.cloudiness}%</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Prévisions */}
      {previsions.length > 0 && (
        <div className="card-previsions">
          <h2>
            <i className="fas fa-calendar"></i> Mety ho toetry ny andro anatin'ny 5 andro manaraka (5 jours)
          </h2>
          <div className="grille-previsions">
            {previsions.map((p, index) => (
              <div key={index} className="carte-prevision">
                <div className="date">
                  {new Date(p.date).toLocaleDateString('fr-FR', {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric',
                  })}
                </div>
                <div className="icone">{iconeMeteo[p.mainWeather] || '🌤️'}</div>
                <div className="temps">
                  <span className="min">{Math.round(p.tempMin)}°</span>
                  <span className="max">{Math.round(p.tempMax)}°</span>
                </div>
                <small>{p.description}</small>
                {p.rainfall > 0 && (
                  <div className="pluie">
                    <i className="fas fa-cloud-rain"></i> {p.rainfall} mm
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Message erreur */}
      {erreur && (
        <div className="alerte-erreur">
          <i className="fas fa-exclamation-circle"></i>
          <p>{erreur}</p>
        </div>
      )}
    </div>
  );
}
