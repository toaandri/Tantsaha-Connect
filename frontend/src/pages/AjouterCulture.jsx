import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { cultures } from '../services/api';
import '../styles/AjouterCulture.css';

export default function AjouterCulture() {
  const navigate = useNavigate();
  const [formulaire, setFormulaire] = useState({
    typeculture: '',
    nomChamp: '',
    dateplantation: '',
    surfaceChamp: '',
    latitude: '',
    longitude: '',
  });
  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur] = useState('');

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

  const gererChangement = (e) => {
    const { name, value } = e.target;
    setFormulaire({ ...formulaire, [name]: value });
  };

  const gererAjout = async (e) => {
    e.preventDefault();
    setErreur('');
    setChargement(true);

    try {
      if (!formulaire.typeculture.trim()) {
        throw new Error('Veuillez choisir un type de culture');
      }
      if (!formulaire.nomChamp.trim()) {
        throw new Error('Veuillez entrer un nom de champ');
      }
      if (!formulaire.dateplantation) {
        throw new Error('Veuillez entrer une date de plantation');
      }

      await cultures.creer(
        formulaire.typeculture,
        formulaire.nomChamp,
        formulaire.dateplantation,
        formulaire.surfaceChamp || null,
        formulaire.latitude || null,
        formulaire.longitude || null
      );

      navigate('/cultures');
    } catch (err) {
      setErreur(err.message || err.toString());
    } finally {
      setChargement(false);
    }
  };

  return (
    <div className="page-ajouter-culture">
      {/* En-tête */}
      <div className="en-tete">
        <button onClick={() => navigate('/cultures')} className="bouton-retour">
          <i className="fas fa-arrow-left"></i>
        </button>
        <h1>
          <i className="fas fa-leaf"></i> Ajouter une culture
        </h1>
      </div>

      {/* Formulaire */}
      <form onSubmit={gererAjout} className="formulaire-culture">
        {/* Type de culture */}
        <div className="groupe-formulaire">
          <label htmlFor="typeculture">
            <i className="fas fa-leaf"></i> Type de culture
          </label>
          <div className="grille-types">
            {typesculture.map((type) => (
              <button
                key={type}
                type="button"
                className={`bouton-type ${
                  formulaire.typeculture === type ? 'actif' : ''
                }`}
                onClick={() =>
                  setFormulaire({ ...formulaire, typeculture: type })
                }
              >
                <span className="icone">{icones[type]}</span>
                <span className="nom">{type}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Nom du champ */}
        <div className="groupe-formulaire">
          <label htmlFor="nomChamp">
            <i className="fas fa-field"></i> Nom du champ
          </label>
          <input
            type="text"
            id="nomChamp"
            name="nomChamp"
            value={formulaire.nomChamp}
            onChange={gererChangement}
            placeholder="Ex: Champ Nord"
            required
          />
        </div>

        {/* Date de plantation */}
        <div className="groupe-formulaire">
          <label htmlFor="dateplantation">
            <i className="fas fa-calendar"></i> Date de plantation
          </label>
          <input
            type="date"
            id="dateplantation"
            name="dateplantation"
            value={formulaire.dateplantation}
            onChange={gererChangement}
            required
          />
        </div>

        {/* Surface */}
        <div className="groupe-formulaire">
          <label htmlFor="surfaceChamp">
            <i className="fas fa-ruler"></i> Surface (m²) - Optionnel
          </label>
          <input
            type="number"
            id="surfaceChamp"
            name="surfaceChamp"
            value={formulaire.surfaceChamp}
            onChange={gererChangement}
            placeholder="Ex: 1000"
          />
        </div>

        {/* Latitude */}
        <div className="groupe-formulaire">
          <label htmlFor="latitude">
            <i className="fas fa-map-marker-alt"></i> Latitude - Optionnel
          </label>
          <input
            type="number"
            id="latitude"
            name="latitude"
            value={formulaire.latitude}
            onChange={gererChangement}
            placeholder="Ex: -18.87"
            step="0.01"
          />
        </div>

        {/* Longitude */}
        <div className="groupe-formulaire">
          <label htmlFor="longitude">
            <i className="fas fa-map-marker-alt"></i> Longitude - Optionnel
          </label>
          <input
            type="number"
            id="longitude"
            name="longitude"
            value={formulaire.longitude}
            onChange={gererChangement}
            placeholder="Ex: 47.50"
            step="0.01"
          />
        </div>

        {/* Message d'erreur */}
        {erreur && (
          <div className="alerte-erreur">
            <i className="fas fa-exclamation-circle"></i>
            <p>{erreur}</p>
          </div>
        )}

        {/* Bouton */}
        <button
          type="submit"
          disabled={chargement}
          className="bouton-principal"
        >
          {chargement ? (
            <>
              <i className="fas fa-spinner fa-spin"></i> Création...
            </>
          ) : (
            <>
              <i className="fas fa-plus"></i> Créer culture
            </>
          )}
        </button>
      </form>
    </div>
  );
}