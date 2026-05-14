import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { cultures, conseils, observations as observationsAPI } from '../services/api';
import '../styles/DetailCulture.css';
import ObservationModal from '../components/ObservationModal'; // ← le popup

export default function DetailCulture() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [culture, setCulture] = useState(null);
  const [conseilsPlante, setConseilsPlante] = useState([]);
  const [observationsCulture, setObservationsCulture] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editObservation, setEditObservation] = useState(null);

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
    const chargerDetails = async () => {
      try {
        const cult = await cultures.obtenirParId(id);
        setCulture(cult);

        if (cult) {
          try {
            const obs = await observationsAPI.obtenirParCulture(id);
            setObservationsCulture(obs || []);
          } catch (e) {
            console.error('Erreur observations:', e);
          }
        }
      } catch (err) {
        setErreur('Erreur chargement culture');
      } finally {
        setChargement(false);
      }
    };

    if (id) {
      chargerDetails();
    }
  }, [id]);

  const gererChangementStatut = async (nouveauStatut) => {
    try {
      await cultures.mettreAJourStatut(id, nouveauStatut);
      const cult = await cultures.obtenirParId(id);
      setCulture(cult);
    } catch (err) {
      setErreur('Erreur mise à jour statut');
    }
  };

  const ouvrirModalAjout = () => {
    setEditObservation(null); // nouvelle observation
    setModalOpen(true);
  };
  
  const ouvrirModalEdition = (observation) => {
    setEditObservation(observation); // édition
    setModalOpen(true);
  };
  
  const fermerModal = async (succes) => {
    setModalOpen(false);
    if (succes) {
      // Recharger les observations 
      try {
        const obs = await observationsAPI.obtenirParCulture(id);
        setObservationsCulture(obs || []);
      } catch (e) {
        console.error('Erreur rechargement:', e);
      }
    }
  };

  if (chargement) {
    return (
      <div className="page-detail-culture">
        <div className="chargement">
          <i className="fas fa-spinner fa-spin"></i>
          <p>Chargement...</p>
        </div>
      </div>
    );
  }

  if (!culture) {
    return (
      <div className="page-detail-culture">
        <div className="erreur-culture">
          <i className="fas fa-exclamation-circle"></i>
          <p>Culture non trouvée</p>
          <button onClick={() => navigate('/cultures')} className="bouton-principal">
            ← Retour
          </button>
        </div>
      </div>
    );
  }

  const progression = culture.progression || {};

  return (
    <div className="page-detail-culture">
      {/* En-tête */}
      <div className="en-tete">
        <button onClick={() => navigate('/cultures')} className="bouton-retour">
          <i className="fas fa-arrow-left"></i>
        </button>
        <h1>
          {icones[culture.plantType || culture.typeculture]} {culture.fieldName}
        </h1>
      </div>

      {/* Card informations */}
      <div className="card-info">
        <div className="info-ligne">
          <span className="label">Type:</span>
          <span className="valeur">{culture.plantType || culture.typeculture}</span>
        </div>
        <div className="info-ligne">
          <span className="label">Statut:</span>
          <span
            className="badge-statut"
            style={{
              backgroundColor: couleurStatut[culture.status || culture.statut],
            }}
          >
            {culture.statut || culture.statut}
          </span>
          <select 
              value={culture.statut || culture.statut}
              onChange={(e) => gererChangementStatut(e.target.value)}
              className="select-statut">
              <option value="semis">Semis</option>
              <option value="croissance">Croissance</option>
              <option value="floraison">Floraison</option>
              <option value="maturite">Maturité</option>
              <option value="recolte">Récolte</option>
              <option value="termine">Terminé</option>
            </select>
        </div>
        <div className="info-ligne">
          <span className="label">Date plantation:</span>
          <span className="valeur">
            {new Date(culture.plantDate).toLocaleDateString('fr-FR')}
          </span>
        </div>
      </div>

      {/* Progression */}
      <div className="card-progression">
        <h2>
          <i className="fas fa-chart-bar"></i> Progression
        </h2>
        <div className="progression-grande">
          <div className="pourcentage-grand">{progression.percentage || 0}%</div>
          <div className="barre-progress-grande">
            <div
              className="progress-remplie"
              style={{ width: `${progression.percentage || 0}%` }}
            ></div>
          </div>
          <div className="infos-progression">
            <p>
              <i className="fas fa-hourglass-end"></i>
              {progression.daysRemaining || 0} jours restants
            </p>
            <p>
              <i className="fas fa-flag-checkered"></i>
              {progression.elapsedDays || 0} / {progression.totalDays || 0} jours
            </p>
          </div>
        </div>

        {/* Étape actuelle */}
        <div className="etape-actuelle">
          <h3>Étape actuelle</h3>
          <div className="badge-etape">{progression.currentStage || 'semis'}</div>
          {progression.watering && (
            <p className="arrosage">
              <i className="fas fa-tint"></i> Arrosage: {progression.watering}
            </p>
          )}
        </div>

        {/* Milestones */}
        {progression.milestones && (
          <div className="milestones">
            <h3>Jalons</h3>
            <div className="timeline">
              {progression.milestones.map((m, index) => (
                <div
                  key={index}
                  className={`milestone ${
                    progression.percentage >= m.percentage ? 'completed' : ''
                  }`}
                >
                  <div className="dot"></div>
                  <div className="label">{m.label}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Conseils */}
      {conseilsPlante.length > 0 && (
        <div className="card-conseils">
          <h2>
            <i className="fas fa-lightbulb"></i> Conseils pour cette étape
          </h2>
          <div className="liste-conseils">
            {conseilsPlante.map((c) => (
              <div key={c.id} className="conseil-item">
                <i className={c.icon || 'fas fa-leaf'}></i>
                <div className="contenu">
                  <p className="conseil">{c.adviceFr || c.advice}</p>
                  {c.duration && (
                    <small>
                      <i className="fas fa-clock"></i> {c.duration}
                    </small>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Observations */}
      <div className="card-observations">
        <h2>
          <i className="fas fa-list"></i> Observations ({observationsCulture.length})
        </h2>
        {observationsCulture.length === 0 ? (
          <p className="aucune">Aucune observation</p>
        ) : (
          <div className="liste-observations">
            {observationsCulture.map((o) => (
              <div key={o.id} className="observation-item">
                <span className={`type-obs ${o.type}`}>{o.type}</span>
                <p>{o.description}</p>
                <small>{new Date(o.date).toLocaleDateString('fr-FR')}</small>
                {/* Bouton modifier */}
                <button 
                  onClick={() => ouvrirModalEdition(o)} 
                  className="bouton-modifier petit"
                >
                  <i className="fas fa-edit"></i>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

{/* Actions */}
<div className="actions">
  <button onClick={ouvrirModalAjout} className="bouton-principal">
    <i className="fas fa-plus"></i> Ajouter observation
  </button>
</div>

{/* Le popup (il apparaît quand modalOpen = true) */}
<ObservationModal
  isOpen={modalOpen}
  onClose={fermerModal}
  cultureId={culture?.id}
  existingObservation={editObservation}
/>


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
