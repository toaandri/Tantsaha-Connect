import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authentification } from '../services/api';
import { sauvegarderToken, sauvegarderUtilisateur } from '../services/storage';
import '../styles/Connexion.css';

export default function Connexion() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [motdepasse, setMotdepasse] = useState('');
  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur] = useState('');

  const gererConnexion = async (e) => {
    e.preventDefault();
    setErreur('');
    setChargement(true);

    try {
      const resultat = await authentification.connexion(email, motdepasse);
      sauvegarderToken(resultat.token);
      sauvegarderUtilisateur(resultat.utilisateur);

      navigate('/tableau-de-bord');
    } catch (err) {
      setErreur(err.erreur || 'Erreur de connexion');
    } finally {
      setChargement(false);
    }
  };

  return (
    <div className="page-connexion">
      <div className="en-tete">
        <i className="fas fa-leaf"></i>
        <h1>Tantsaha Connect</h1>
        <p className="sous-titre">Gestion agricole intelligente</p>
      </div>

      {/* Formulaire */}
      <form onSubmit={gererConnexion} className="formulaire-connexion">
        {/* Email */}
        <div className="groupe-formulaire">
          <label htmlFor="email">
            <i className="fas fa-envelope"></i> Email
          </label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="exemple@email.com"
            required
          />
        </div>

        {/* Mot de passe */}
        <div className="groupe-formulaire">
          <label htmlFor="motdepasse">
            <i className="fas fa-lock"></i> Mot de passe
          </label>
          <input
            type="password"
            id="motdepasse"
            value={motdepasse}
            onChange={(e) => setMotdepasse(e.target.value)}
            placeholder="6 caractères minimum"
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

        {/* Bouton de connexion */}
        <button
          type="submit"
          disabled={chargement}
          className="bouton-principal"
        >
          {chargement ? (
            <>
              <i className="fas fa-spinner fa-spin"></i> Connexion en cours...
            </>
          ) : (
            <>
              <i className="fas fa-sign-in-alt"></i> Se connecter
            </>
          )}
        </button>
      </form>

      {/* Lien vers inscription */}
      <div className="lien-inscription">
        <p>Pas encore de compte ?</p>
        <Link to="/inscription">
          <i className="fas fa-user-plus"></i> Créer un compte
        </Link>
      </div>

      
    </div>
  );
}