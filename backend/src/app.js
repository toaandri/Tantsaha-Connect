const path = require('path');
const express = require('express');
const cors = require('cors');

require('dotenv').config({
  path: path.resolve(__dirname, '../../.env'),
  override: true,
});

const { sequelize } = require('./config/database');

sequelize.authenticate()
  .then(() => console.log('Connexion DB OK'))
  .catch(err => console.error(' Erreur connexion DB:', err.message));


require('./models/associations')();
const User = require('./models/User');
const Culture = require('./models/Culture');
const Observation = require('./models/Observation');
  
console.log(Observation.associations ? Object.keys(Observation.associations) : "aucune");

// Importer les routes
const authentificationRoutes = require('./routes/authentificationRoutes');
const cultureRoutes = require('./routes/cultureRoutes');
const weatherRoutes = require('./routes/weatherRoutes');
const adviceRoutes = require('./routes/adviceRoutes');
const observationRoutes = require('./routes/observationRoutes');

const app = express();

// MIDDLEWARE GLOBAL

app.use(cors({
  origin: true,
  credentials: true,
  allowedHeaders:['*'],
}));

app.options('*', cors());  // gère les OPTIONS pour tous les endpoints

app.use(express.json());

app.use(express.urlencoded({ extended: true }));

// ROUTES

app.get('/api/health', (req, res) => { // Route de santé (pour vérifier que le serveur répond)

  res.json({ 
    status: 'ok',
    message: 'API Tantsaha Connect opérationnelle',
    timestamp: new Date()
  });
});

app.use('/api/auth', authentificationRoutes);

app.use('/api/cultures', cultureRoutes);

app.use('/api/weather', weatherRoutes);

app.use('/api/advice', adviceRoutes);

app.use('/api/observations', observationRoutes);

// GESTION DES ERREURS

app.use((req, res) => {
  res.status(404).json({
    error: 'Endpoint non trouvé',
    path: req.path,
    method: req.method
  });
});

app.use((err, req, res, next) => {
  console.error('Erreur:', err);
  
  res.status(err.status || 500).json({
    error: err.message || 'Erreur interne du serveur',
    timestamp: new Date()
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Serveur démarré sur le port ${PORT}`);
});
module.exports = app;
