import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authentification } from '../services/api';
import { sauvegarderToken, sauvegarderUtilisateur } from '../services/storage';
import '../styles/Inscription.css';

export default function Inscription() {
  const navigate = useNavigate();
  const [formulaire, setFormulaire] = useState({
    nom: '',
    email: '',
    motdepasse: '',
    confirmationMotdepasse: '',
    region: '',
    langue: 'mg',
  });
  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur] = useState('');

  // Regions de Madagascar
  const regions = [
    'Analamanga',
    'Amoron\'i Mania',
    'Androy',
    'Anosy',
    'Betsiboka',
    'Bongolava',
    'Diana',
    'Ihorombe',
    'Itasy',
    'Melaky',
    'Menabe',
    'Sava',
    'Vakinankaratra',
    'Vatovavy Fitovinany',
  ];

  const gererChangement = (e) => {
    const { name, value } = e.target;
    setFormulaire({ ...formulaire, [name]: value });
  };

  const gererInscription = async (e) => {
    e.preventDefault();
    setErreur('');
    setChargement(true);

    try {
      // Vérifications
      if (!formulaire.nom.trim()) 
        {
            throw { erreur: 'Veuillez entrer votre nom' };
      }
      if (formulaire.motdepasse.length < 6) {
        throw { erreur: 'Le mot de passe doit contenir 6 caractères minimum' };
      }
      if (formulaire.motdepasse !== formulaire.confirmationMotdepasse) {
        throw { erreur: 'Les mots de passe ne correspondent pas' };
      }

      // Appeler l'API
      const resultat = await authentification.inscription(
        formulaire.nom,
        formulaire.email,
        formulaire.motdepasse,
        formulaire.confirmationMotdepasse,
        formulaire.region,
        formulaire.langue
      );

      // Sauvegarder
      sauvegarderToken(resultat.token);
      sauvegarderUtilisateur(resultat.utilisateur);

      // Rediriger
      navigate('/tableau-de-bord');
    } catch (err) {
      setErreur(err.erreur || 'Erreur inscription');
    } finally {
      setChargement(false);
    }
  };

  return (
    <div className="page-inscription">
      {/* Titre */}
      <div className="en-tete">
        <i className="fas fa-leaf"></i>
        <h1>Tantsaha Connect</h1>
        <p className="sous-titre">Créer un compte</p>
      </div>

      {/* Formulaire */}
      <form onSubmit={gererInscription} className="formulaire-inscription">
        {/* Nom */}
        <div className="groupe-formulaire">
          <label htmlFor="nom">
            <i className="fas fa-user"></i> Nom complet
          </label>
          <input
            type="text"
            id="nom"
            name="nom"
            value={formulaire.nom}
            onChange={gererChangement}
            placeholder="Votre nom"
            required
          />
        </div>

        {/* Email */}
        <div className="groupe-formulaire">
          <label htmlFor="email">
            <i className="fas fa-envelope"></i> Email
          </label>
          <input
            type="email"
            id="email"
            name="email"
            value={formulaire.email}
            onChange={gererChangement}
            placeholder="email@exemple.com"
            required
          />
        </div>

        {/* Region */}
        <div className="groupe-formulaire">
          <label htmlFor="region">
            <i className="fas fa-map-marker-alt"></i> Région
          </label>
          <select
            id="region"
            name="region"
            value={formulaire.region}
            onChange={gererChangement}
            required
          >
            <option value="">-- Choisir une région --</option>
            {regions.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        {/* Langue */}
        <div className="groupe-formulaire">
          <label htmlFor="langue">
            <i className="fas fa-language"></i> Langue
          </label>
          <select
            id="langue"
            name="langue"
            value={formulaire.langue}
            onChange={gererChangement}
          >
            <option value="mg">🇲🇬 Malagasy</option>
            <option value="fr">🇫🇷 Français</option>
          </select>
        </div>

        {/* Mot de passe */}
        <div className="groupe-formulaire">
          <label htmlFor="motdepasse">
            <i className="fas fa-lock"></i> Mot de passe
          </label>
          <input
            type="password"
            id="motdepasse"
            name="motdepasse"
            value={formulaire.motdepasse}
            onChange={gererChangement}
            placeholder="6 caractères minimum"
            required
          />
        </div>

        {/* Confirmation */}
        <div className="groupe-formulaire">
          <label htmlFor="confirmationMotdepasse">
            <i className="fas fa-check-circle"></i> Confirmer mot de passe
          </label>
          <input
            type="password"
            id="confirmationMotdepasse"
            name="confirmationMotdepasse"
            value={formulaire.confirmationMotdepasse}
            onChange={gererChangement}
            placeholder="Répéter le mot de passe"
            required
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
              <i className="fas fa-user-plus"></i> Créer un compte
            </>
          )}
        </button>
      </form>

      {/* Lien login */}
      <div className="lien-connexion">
        <p>Vous avez déjà un compte ?</p>
        <Link to="/connexion">
          <i className="fas fa-sign-in-alt"></i> Se connecter
        </Link>
      </div>
    </div>
  );
}
