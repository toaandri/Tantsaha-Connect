const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const CacheMeteo = sequelize.define('CacheMeteo', {
  // ID unique
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },

  // Latitude de la localisation
  latitude: {
    type: DataTypes.DECIMAL(10, 6),
    allowNull: false
  },

  // Longitude de la localisation
  longitude: {
    type: DataTypes.DECIMAL(10, 6),
    allowNull: false
  },

  // Région/Ville
  region: {
    type: DataTypes.STRING,
    allowNull: true
  },

  // Données météo complètes (JSON)
  donnees: {
    type: DataTypes.JSONB,
    allowNull: false
  },

  // Date du cache
  dateCache: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },

  // Date d'expiration du cache
  dateExpiration: {
    type: DataTypes.DATE,
    allowNull: true
  }
}, {
  timestamps: false,
  tableName: 'cache_meteo'
});

module.exports = CacheMeteo;