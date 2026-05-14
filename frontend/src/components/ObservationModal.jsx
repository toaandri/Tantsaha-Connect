
import React, { useState, useEffect } from 'react';
import { observations as observationsAPI } from '../services/api';
import '../styles/DetailCulture.css';

export default function ObservationModal({ isOpen, onClose, cultureId, existingObservation = null }) {
  const [form, setForm] = useState({
    type: '',
    description: '',
    severity: '',
    imageUrl: '',
  });
  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur] = useState('');

  useEffect(() => {
    if (existingObservation) {
      setForm({
        type: existingObservation.type || '',
        description: existingObservation.description || '',
        severity: existingObservation.severity || '',
        imageUrl: existingObservation.imageUrl || '',
      });
    } else {
      setForm({
        type: 'observation',
        description: '',
        severity: 'faible',
        imageUrl: '',
      });
    }
  }, [existingObservation]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErreur('');
    setChargement(true);

    try {
      if (existingObservation) {
        await observationsAPI.supprimer(existingObservation.id);
      }
      await observationsAPI.creer(
        cultureId,
        form.type,
        form.description,
        form.severity || null,
        form.imageUrl || null
      );
      onClose(true); 
    } catch (err) {
      setErreur(err.erreur || 'Impossible d\'enregistrer l\'observation');
    } finally {
      setChargement(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay"> 
      <div className="card-observations"> 
        <h2>
          {existingObservation ? 'Modifier l\'observation' : 'Nouvelle observation'}
        </h2>

        {erreur && (
          <div className="alerte-erreur">
            <i className="fas fa-exclamation-circle"></i>
            <p>{erreur}</p>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="groupe-formulaire">
            <label htmlFor="type">
              <i className="fas fa-tag"></i> Type d'observation *
            </label>
            <select
              id="type"
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              required
            >
              <option value="">Choisir...</option>
              <option value="pluie">Pluie 🌧️</option>
              <option value="ravageur">Ravageur 🐛</option>
              <option value="maladie">Maladie 🦠</option>
              <option value="arrosage">Arrosage 💧</option>
              <option value="fertilisation">Fertilisation 🌾</option>
              <option value="observation">Observation générale 👁️</option>
            </select>
          </div>

          {/* Groupe pour description */}
          <div className="groupe-formulaire">
            <label htmlFor="description">
              <i className="fas fa-comment"></i> Description *
            </label>
            <textarea
              id="description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Décrivez ce que vous avez observé..."
              rows="4"
              required
            />
          </div>

          {/* Groupe pour sévérité */}
          <div className="groupe-formulaire">
            <label htmlFor="severity">
              <i className="fas fa-exclamation-triangle"></i> Sévérité
            </label>
            <select
              id="severity"
              value={form.severity}
              onChange={(e) => setForm({ ...form, severity: e.target.value })}
            >
              <option value="">Non applicable</option>
              <option value="faible">Faible</option>
              <option value="moyen">Moyen</option>
              <option value="grave">Grave</option>
            </select>
          </div>


          {/* Boutons */}
          <div className="actions"> {/* Utilise la classe actions existante */}
            <button
              type="button"
              onClick={() => onClose(false)}
              disabled={chargement}
              className="bouton-secondaire"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={chargement}
              className="bouton-principal"
            >
              {chargement ? (
                <>
                  <i className="fas fa-spinner fa-spin"></i> Enregistrement...
                </>
              ) : (
                <>
                  <i className="fas fa-save"></i> Enregistrer
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}