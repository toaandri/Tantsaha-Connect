import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { conseils } from '../services/api';
import '../styles/Conseils.css';

export default function Conseils() {
  const navigate = useNavigate();
  const [tousConseil, setTousConseils] = useState([]);
  const [conseilsFiltres, setConseilsFiltres] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');
  const [filtreType, setFiltreType] = useState('tous');
  const [filtreEtape, setFiltreEtape] = useState('tous');

  const typesculture = [
    'riz',
    'mais',
    'carotte',
    'tomate',
    'haricot',
    'manioc',
    'arachide',
    'oignon',
    'patate_douce',
  ];

  const etapes = [
    'preparation',
    'semis',
    'croissance',
    'floraison',
    'maturite',
    'recolte',
  ];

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

  useEffect(() => {
    const chargerConseils = async () => {
      try {
        const cons = await conseils.obtenirTous();
        setTousConseils(cons || []);
      } catch (err) {
        setErreur('Erreur chargement conseils');
      } finally {
        setChargement(false);
      }
    };

    chargerConseils();
  }, []);

  useEffect(() => {
    let filtres = tousConseil;

    if (filtreType !== 'tous') {
      filtres = filtres.filter((c) => c.plantType === filtreType);
    }

    if (filtreEtape !== 'tous') {
      filtres = filtres.filter((c) => c.stage === filtreEtape);
    }

    setConseilsFiltres(filtres);
  }, [tousConseil, filtreType, filtreEtape]);

  if (chargement) {
    return (
      <div className="page-conseils">
        <div className="chargement">
          <i className="fas fa-spinner fa-spin"></i>
          <p>Chargement conseils...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-conseils">
      {/* En-tête */}
      <div className="en-tete">
        <button onClick={() => navigate('/tableau-de-bord')} className="bouton-retour">
          <i className="fas fa-arrow-left"></i>
        </button>
        <h1>
          <i className="fas fa-lightbulb"></i> Toro-Hevitra
        </h1>
      </div>

      {/* Filtres */}
      <div className="filtres-container">
        <div className="filtre-groupe">
          <label>Karazany</label>
          <div className="filtres-scroll">
            <button
              className={`filtre ${filtreType === 'tous' ? 'actif' : ''}`}
              onClick={() => setFiltreType('tous')}
            >
              Tous
            </button>
            {typesculture.map((type) => (
              <button
                key={type}
                className={`filtre ${filtreType === type ? 'actif' : ''}`}
                onClick={() => setFiltreType(type)}
              >
                {icones[type]} {type}
              </button>
            ))}
          </div>
        </div>

        <div className="filtre-groupe">
          <label>Ny dingan'ny fambolena azy</label>
          <div className="filtres-scroll">
            <button
              className={`filtre ${filtreEtape === 'tous' ? 'actif' : ''}`}
              onClick={() => setFiltreEtape('tous')}
            >
              Tous
            </button>
            {etapes.map((etape) => (
              <button
                key={etape}
                className={`filtre ${filtreEtape === etape ? 'actif' : ''}`}
                onClick={() => setFiltreEtape(etape)}
              >
                {etape}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Conseils */}
      {conseilsFiltres.length === 0 ? (
        <div className="aucun-conseil">
          <i className="fas fa-search"></i>
          <p>Tsy misy toro-hevitra mifanaraka amin'ilay tadiavinao</p>
        </div>
      ) : (
        <div className="liste-conseils">
          {conseilsFiltres.map((c) => (
            <div key={c.id} className="carte-conseil">
              <div className="entete-conseil">
                <span className="icone-plante">{icones[c.plantType]}</span>
                <div className="meta">
                  <span className="type">{c.plantType}</span>
                  <span className="etape">{c.stage}</span>
                </div>
              </div>

              <div className="contenu-conseil">
                <p className="conseil">{c.adviceFr || c.advice || c.adviceMg}</p>

                <div className="details-conseil">
                  {c.duration && (
                    <div className="detail">
                      <i className="fas fa-clock"></i>
                      <span>{c.duration}</span>
                    </div>
                  )}
                  {c.waterNeeds && (
                    <div className="detail">
                      <i className="fas fa-tint"></i>
                      <span>{c.waterNeeds}</span>
                    </div>
                  )}
                  {c.soilType && (
                    <div className="detail">
                      <i className="fas fa-leaf"></i>
                      <span>{c.soilType}</span>
                    </div>
                  )}
                </div>

                {c.pestsPrevention && (
                  <div className="section">
                    <strong>🐛 Prévention:</strong>
                    <p>{c.pestsPrevention}</p>
                  </div>
                )}

                {c.fertilizer && (
                  <div className="section">
                    <strong>🌾 Engrais:</strong>
                    <p>{c.fertilizer}</p>
                  </div>
                )}
              </div>
            </div>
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
