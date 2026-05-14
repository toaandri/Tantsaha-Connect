const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const Utilisateur = require('./User');

const FileAttente = sequelize.define('FileAttente', {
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

  // Type d'opération
  type: {
    type: DataTypes.ENUM(
      'creer_culture',
      'modifier_culture',
      'supprimer_culture',
      'creer_observation',
      'modifier_observation',
      'supprimer_observation'
    ),
    allowNull: false
  },

  // Données à synchroniser (format JSON)
  donnees: {
    type: DataTypes.JSONB,
    allowNull: false
  },

  // État actuel de la tâche
  etat: {
    type: DataTypes.ENUM('en_attente', 'en_cours', 'succes', 'erreur'),
    defaultValue: 'en_attente'
  },

  // Nombre de tentatives de synchro
  tentatives: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },

  // Dernière erreur rencontrée
  derniereErreur: {
    type: DataTypes.TEXT,
    allowNull: true
  },

  // Date de création
  dateCreation: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },

  // Date de modification
  dateModification: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },

  // Date de synchronisation réussie
  dateSynchro: {
    type: DataTypes.DATE,
    allowNull: true
  }
}, {
  timestamps: false,
  tableName: 'file_attente'
});

// Relations
FileAttente.belongsTo(Utilisateur, { foreignKey: 'idUtilisateur' });
Utilisateur.hasMany(FileAttente, { foreignKey: 'idUtilisateur' });

module.exports = FileAttente;