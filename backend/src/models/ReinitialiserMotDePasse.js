const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const Utilisateur = require('./User');

const ReinitialiserMotDePasse = sequelize.define('ReinitialiserMotDePasse', {
  // ID unique
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },

  // Référence à l'utilisateur
  idUtilisateur: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: Utilisateur,
      key: 'id'
    }
  },

  // Token unique pour la réinitialisation
  token: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },

  // Date de création du token
  dateCreation: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },

  // Date d'expiration du token (1 heure)
  dateExpiration: {
    type: DataTypes.DATE,
    allowNull: false
  },

  // Si le token a déjà été utilisé
  utilise: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
}, {
  timestamps: false,
  tableName: 'reinitialisation_motdepasse'
});

// Relations
ReinitialiserMotDePasse.belongsTo(Utilisateur, { foreignKey: 'idUtilisateur' });
Utilisateur.hasMany(ReinitialiserMotDePasse, { foreignKey: 'idUtilisateur' });
