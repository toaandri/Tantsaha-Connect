import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { cultures, meteo } from '../services/api';
import { obtenirUtilisateur, supprimerToken } from '../services/storage';
import '../styles/TableauDeBord.css';

export default function TableauDeBord() {
  const navigate = useNavigate();
  const utilisateur = obtenirUtilisateur();
  const [mesCultures, setMesCultures] = useState([]);
  const [meteoActuelle, setMeteoActuelle] = useState(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');

  // Charger les données
  useEffect(() => {
    const chargerDonnees = async () => {
      try {
        // Récupérer les cultures
        const cult = await cultures.obtenirTous();
        setMesCultures(cult || []);

        // Récupérer la météo
        if (utilisateur?.region) {
          try {
            const met = await meteo.obtenirActuelle(-18.8792, 47.5079, utilisateur.region);
            setMeteoActuelle(met);
          } catch (e) {
            console.error('Erreur météo:', e);
            console.error('Details erreur:', e.response?.data || e.message || e);
            setErreur('Meteo indisponible pour le moment  ');
          }
        }
      } catch (err) {
        setErreur('Erreur chargement données');
      } finally {
        setChargement(false);
      }
    };

    if (utilisateur) {
      chargerDonnees();
    } else {
      navigate('/connexion');
    }
  }, [utilisateur?.id]);

  const gererDeconnexion = () => {
    supprimerToken();
    navigate('/connexion');
  };

  const obtenirStatutCouleur = (statut) => {
    const couleurs = {
      semis: '#FFA500',
      croissance: '#90EE90',
      floraison: '#FFD700',
      maturite: '#FF6347',
      recolte: '#228B22',
      termine: '#808080',
    };
    return couleurs[statut] || '#999';
  };

  const obtenirIconePlante = (type) => {
    const icones = {
      riz: '🍚',
      mais: '🌽',
      carotte: '🥕',
      tomate: '🍅',
      haricot: '🫘',
      manioc: '🥔',
      arachide: '🥜',
      oignon: '🧅',
      patate_douce: '🍠',
    };
    return icones[type] || '🌾';
  };

  if (chargement) {
    return (
      <div className="page-tableau-bord">
        <div className="chargement">
          <i className="fas fa-spinner fa-spin"></i>
          <p>Miandrasa kely</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-tableau-bord">
      {/* En-tête */}
      <div className="entete-dashboard">
        <div className="titre-principal">
          <i className="fas fa-home"></i>
          <h1>Tantsaha Connect</h1>
        </div>
        <div className="profil">
          <span className="nom-utilisateur">{utilisateur?.nom || 'Utilisateur'}</span>
          <button onClick={gererDeconnexion} className="bouton-deconnexion">
            <i className="fas fa-sign-out-alt"></i>
          </button>
        </div>
      </div>

      {/* Météo */}
      {meteoActuelle && (
        <div className="carte-meteo">
          <div className="en-tete-carte">
            <i className="fas fa-cloud-sun"></i>
            <h2>Météo</h2>
          </div>
          <div className="contenu-meteo">
            <div className="temperature">
              <span className="valeur">{Math.round(meteoActuelle.currentTemp)}°C</span>
              <span className="description">{meteoActuelle.description}</span>
            </div>
            <div className="details">
              <div className="detail">
                <i className="fas fa-tint"></i>
                <span>{meteoActuelle.humidity}%</span>
              </div>
              <div className="detail">
                <i className="fas fa-wind"></i>
                <span>{meteoActuelle.windSpeed} km/h</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cultures */}
      <div className="section-cultures">
        <div className="en-tete-section">
          <h2>
            <i className="fas fa-list"></i> Ny voliko : anaky "{mesCultures.length}"
          </h2>
          <Link to="/ajouter-culture" className="bouton-ajouter">
            <i className="fas fa-plus"></i>Anampy voly
          </Link>
        </div>

        {mesCultures.length === 0 ? (
          <div className="aucune-culture">
            <i className="fas fa-inbox"></i>
            <p>Tsy manana voly enao zao, mampidira</p>
            <Link to="/ajouter-culture" className="bouton-principal">
              <i className="fas fa-plus"></i> hanomboka
            </Link>
          </div>
        ) : (
          <div className="liste-cultures">
            {mesCultures.map((culture) => (
              <Link
                key={culture.id}
                to={`/culture/${culture.id}`}
                className="carte-culture"
              >
                <div className="icone-plante">
                  {obtenirIconePlante(culture.plantType || culture.typeculture)}
                </div>
                <div className="infos-culture">
                  <h3>{culture.nomChamp || 'Sans nom'}</h3>
                  <p className="type">
                    {culture.plantType || culture.typeculture}
                  </p>
                </div>
                <div className="statut">
                  <div
                    className="badge-statut"
                    style={{
                      backgroundColor: obtenirStatutCouleur(
                        culture.status || culture.statut
                      ),
                    }}
                  >
                    {culture.status || culture.statut}
                  </div>
                </div>
                <div className="progression">
                  <div className="barre-progress">
                    <div
                      className="progress-remplie"
                      style={{
                        width: `${culture.progression?.percentage || 0}%`,
                      }}
                    ></div>
                  </div>
                  <span className="pourcentage">
                    {culture.progression?.percentage || 0}%
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Raccourcis */}
      <div className="raccourcis">
        <Link to="/meteo" className="raccourci">
          <i className="fas fa-cloud"></i>
          <span>Mety ho toetry ny andro</span>
        </Link>
        <Link to="/conseils" className="raccourci">
          <i className="fas fa-lightbulb"></i>
          <span>Fanampiana</span>
        </Link>
        <Link to="/observations" className="raccourci">
          <i className="fas fa-list"></i>
          <span>Fanamarihana</span>
        </Link>
      </div>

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
