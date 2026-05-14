import React, { useEffect, useState } from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom';
import { obtenirToken } from './services/storage';

// Pages d'authentification
import Connexion from './pages/Connexion';
import Inscription from './pages/Inscription';

// Pages principales
import TableauDeBord from './pages/TableauDeBord';
import ListeCultures from './pages/ListeCultures';
import AjouterCulture from './pages/AjouterCulture';
import DetailCulture from './pages/DetailCulture';
import Meteo from './pages/Meteo';
import Conseils from './pages/Conseils';
import Observations from './pages/Observations';

// Composant de protection
import ProtectedRoute from './components/ProtectedRoute';

// CSS
import './App.css';

function App() {
  const [initialLoading, setInitialLoading] = useState(true);

  // Vérifier si utilisateur est connecté au démarrage
  useEffect(() => {
    const token = obtenirToken();
    setInitialLoading(false);
  }, []);

  if (initialLoading) {
    return (
      <div className="chargement-app">
        <i className="fas fa-leaf"></i>
        <p>Tantsaha Connect...</p>
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        {/* ============================================
            ROUTES PUBLIQUES (Sans authentification)
            ============================================ */}

        <Route path="/connexion" element={<Connexion />} />
        <Route path="/inscription" element={<Inscription />} />

        {/* ============================================
            ROUTES PROTÉGÉES (Avec authentification)
            ============================================ */}

        {/* Tableau de bord */}
        <Route
          path="/tableau-de-bord"
          element={
            <ProtectedRoute>
              <TableauDeBord />
            </ProtectedRoute>
          }
        />

        {/* Cultures */}
        <Route
          path="/cultures"
          element={
            <ProtectedRoute>
              <ListeCultures />
            </ProtectedRoute>
          }
        />

        <Route
          path="/ajouter-culture"
          element={
            <ProtectedRoute>
              <AjouterCulture />
            </ProtectedRoute>
          }
        />

        <Route
          path="/culture/:id"
          element={
            <ProtectedRoute>
              <DetailCulture />
            </ProtectedRoute>
          }
        />

        {/* Météo */}
        <Route
          path="/meteo"
          element={
            <ProtectedRoute>
              <Meteo />
            </ProtectedRoute>
          }
        />

        {/* Conseils */}
        <Route
          path="/conseils"
          element={
            <ProtectedRoute>
              <Conseils />
            </ProtectedRoute>
          }
        />

        {/* Observations */}
        <Route
          path="/observations"
          element={
            <ProtectedRoute>
              <Observations />
            </ProtectedRoute>
          }
        />

        {/* ============================================
            REDIRECTION PAR DÉFAUT
            ============================================ */}

        <Route
          path="/"
          element={<Navigate to="/tableau-de-bord" replace />}
        />

        {/* ============================================
            PAGE 404
            ============================================ */}

        <Route
          path="*"
          element={
            <div
              style={{
                padding: '40px',
                textAlign: 'center',
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <div>
                <h1>❌ Page non trouvée</h1>
                <a href="/tableau-de-bord">← Retour au tableau de bord</a>
              </div>
            </div>
          }
        />
      </Routes>
    </Router>
  );
}

export default App;