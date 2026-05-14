import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { cultures } from '../services/api';
import '../styles/ListeCultures.css';

export default function ListeCultures() {
  const navigate = useNavigate();
  const [mesCultures, setMesCultures] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');
  const [filtreStatut, setFiltreStatut] = useState('tous');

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

  const couleurStatut = {
    semis: '#FFA500',
    croissance: '#90EE90',
    floraison: '#FFD700',
    maturite: '#FF6347',
    recolte: '#228B22',
    termine: '#808080',
  };

  useEffect(() => {
    const chargerCultures = async () => {
      try {
        const cult = await cultures.obtenirTous();
        setMesCultures(cult || []);
      } catch (err) {
        setErreur('Erreur chargement cultures');
      } finally {
        setChargement(false);
      }
    };

    chargerCultures();
  }, []);

  const culturesFiltrees = mesCultures.filter((c) => {
    if (filtreStatut === 'tous') return true;
    return (c.status || c.statut) === filtreStatut;
  });

  if (chargement) {
    return (
      <div className="page-liste-cultures">
        <div className="chargement">
          <i className="fas fa-spinner fa-spin"></i>
          <p>Chargement...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-liste-cultures">
      {/* En-tête */}
      <div className="en-tete">
        <button onClick={() => navigate('/tableau-de-bord')} className="bouton-retour">
          <i className="fas fa-arrow-left"></i>
        </button>
        <h1>
          <i className="fas fa-list"></i> Mes cultures ({mesCultures.length})
        </h1>
        <Link to="/ajouter-culture" className="bouton-ajouter">
          <i className="fas fa-plus"></i>
        </Link>
      </div>

      {/* Filtres */}
      <div className="filtres">
        <button
          className={`filtre ${filtreStatut === 'tous' ? 'actif' : ''}`}
          onClick={() => setFiltreStatut('tous')}
        >
          Tous
        </button>
        <button
          className={`filtre ${filtreStatut === 'semis' ? 'actif' : ''}`}
          onClick={() => setFiltreStatut('semis')}
        >
          Semis
        </button>
        <button
          className={`filtre ${filtreStatut === 'croissance' ? 'actif' : ''}`}
          onClick={() => setFiltreStatut('croissance')}
        >
          Croissance
        </button>
        <button
          className={`filtre ${filtreStatut === 'recolte' ? 'actif' : ''}`}
          onClick={() => setFiltreStatut('recolte')}
        >
          Récolte
        </button>
      </div>

      {/* Cultures */}
      {culturesFiltrees.length === 0 ? (
        <div className="aucune-culture">
          <i className="fas fa-inbox"></i>
          <p>Aucune culture trouvée</p>
          <Link to="/ajouter-culture" className="bouton-principal">
            <i className="fas fa-plus"></i> Ajouter une culture
          </Link>
        </div>
      ) : (
        <div className="liste-cultures-grid">
          {culturesFiltrees.map((culture) => (
            <Link
              key={culture.id}
              to={`/culture/${culture.id}`}
              className="carte-culture-detail"
            >
              <div className="header-carte">
                <div className="icone-plante">
                  {icones[culture.plantType || culture.typeculture]}
                </div>
                <div
                  className="badge-statut"
                  style={{
                    backgroundColor: couleurStatut[culture.status || culture.statut],
                  }}
                >
                  {culture.status || culture.statut}
                </div>
              </div>

              <div className="info-carte">
                <h3>{culture.nomChamp || 'Sans nom'}</h3>
                <p className="type">{culture.plantType || culture.typeculture}</p>

                <div className="dates">
                  <small>
                    <i className="fas fa-calendar-check"></i>
                    {new Date(culture.plantDate).toLocaleDateString('fr-FR')}
                  </small>
                </div>

                {culture.progression && (
                  <div className="progression-mini">
                    <div className="barre-progress">
                      <div
                        className="progress-remplie"
                        style={{ width: `${culture.progression.percentage}%` }}
                      ></div>
                    </div>
                    <span>{culture.progression.percentage}%</span>
                  </div>
                )}
              </div>

              <div className="fleche">
                <i className="fas fa-chevron-right"></i>
              </div>
            </Link>
          ))}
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
