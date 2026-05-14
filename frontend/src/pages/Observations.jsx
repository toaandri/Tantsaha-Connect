import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { observations as observationsAPI, cultures } from '../services/api';
import '../styles/Observations.css';

export default function Observations() {
  const navigate = useNavigate();
  const [toutesObservations, setToutesObservations] = useState([]);
  const [cultures_list, setCulturesList] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');
  const [filtreCulture, setFiltreCulture] = useState('tous');
  const [filtreType, setFiltreType] = useState('tous');

  const iconeType = {
    pluie: '🌧️',
    ravageur: '🐛',
    maladie: '🦠',
    arrosage: '💧',
    fertilisation: '🌾',
    observation: '👁️',
  };

  const couleurSeverite = {
    faible: '#f39c12',
    moyen: '#e67e22',
    grave: '#e74c3c',
  };

  useEffect(() => {
    const chargerDonnees = async () => {
      try {
        const obs = await observationsAPI.obtenirTous();
        setToutesObservations(obs || []);

        const cult = await cultures.obtenirTous();
        setCulturesList(cult || []);
      } catch (err) {
        setErreur('Erreur chargement observations');
      } finally {
        setChargement(false);
      }
    };

    chargerDonnees();
  }, []);

  const observationsFiltrees = toutesObservations.filter((o) => {
    if (filtreCulture !== 'tous' && o.idCulture !== parseInt(filtreCulture)) {
      return false;
    }
    if (filtreType !== 'tous' && o.type !== filtreType) {
      return false;
    }
    return true;
  });

  if (chargement) {
    return (
      <div className="page-observations">
        <div className="chargement">
          <i className="fas fa-spinner fa-spin"></i>
          <p>Chargement observations...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-observations">
      {/* En-tête */}
      <div className="en-tete">
        <button onClick={() => navigate('/tableau-de-bord')} className="bouton-retour">
          <i className="fas fa-arrow-left"></i>
        </button>
        <h1>
          <i className="fas fa-list"></i> Fanamarihana, isany : "{toutesObservations.length}"
        </h1>
      </div>

      {/* Filtres */}
      <div className="filtres-container">
        <div className="filtre-groupe">
          <label>anaran'ilay voly</label>
          <select
            value={filtreCulture}
            onChange={(e) => setFiltreCulture(e.target.value)}
            className="select-filtre"
          >
            <option value="tous">Izy rehetra</option>
            {cultures_list.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nomChamp || 'Sans nom'}
              </option>
            ))}
          </select>
        </div>

        <div className="filtre-groupe">
          <label>karazany</label>
          <select
            value={filtreType}
            onChange={(e) => setFiltreType(e.target.value)}
            className="select-filtre"
          >
            <option value="tous">izy rehetra</option>
            <option value="pluie">Momban'ny orana</option>
            <option value="ravageur">mombam'ny biby</option>
            <option value="maladie">Aretina</option>
            <option value="arrosage">fandrarahana rano</option>
            <option value="fertilisation">zezika</option>
            <option value="observation">fanamarihana ankapobeny</option>
          </select>
        </div>
      </div>

      {/* Observations */}
      {observationsFiltrees.length === 0 ? (
        <div className="aucune-observation">
          <i className="fas fa-inbox"></i>
          <p>Aucune observation trouvée</p>
        </div>
      ) : (
        <div className="liste-observations">
          {observationsFiltrees.map((o) => {
            const culture = cultures_list.find((c) => c.id === o.idCulture);
            return (
              <div key={o.id} className="carte-observation">
                <div className="en-tete-carte">
                  <span className="icone-type">{iconeType[o.type]}</span>
                  <div className="infos">
                    <h3>{culture?.nomChamp || 'culture supprimee ou introuvable'}</h3>
                    <small>{new Date(o.date).toLocaleDateString('fr-FR')}</small>
                  </div>
                  {o.severite && (
                    <span
                      className="badge-severite"
                      style={{
                        backgroundColor: couleurSeverite[o.severity],
                      }}
                    >
                      {o.severite}
                    </span>
                  )}
                </div>

                <p className="description">{o.description}</p>

                {o.imageUrl && (
                  <div className="image">
                    <img src={o.imageUrl} alt="Observation" />
                  </div>
                )}

                <div className="badges">
                  <span className="badge-type">{o.type}</span>
                </div>
              </div>
            );
          })}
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
