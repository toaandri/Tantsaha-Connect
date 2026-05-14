const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const CultureAdvice = sequelize.define('CultureAdvice', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  
  // Type de plante
  typeculture: {
    type: DataTypes.ENUM(
      'riz',
      'mais',
      'carotte',
      'tomate',
      'haricot',
      'manioc',
      'arachide',
      'oignon',
      'patate_douce'
    ),
    allowNull: false
  },
  
  // Étape de croissance
  etape: {
    type: DataTypes.ENUM('preparation', 'semis', 'croissance', 'floraison', 'maturite', 'recolte'),
    allowNull: false
  },
  
  // Conseil en malagasy
  conseilMg: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  
  // Conseil en français
  conseilFr: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  
  // Icône Font Awesome
  icone: {
    type: DataTypes.STRING,
    defaultValue: 'fas fa-leaf'
  },
  
  // Priorité (pour affichage)
  priorite: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  
  // Durée de cette étape
  duree: {
    type: DataTypes.STRING,
    allowNull: true
  },
  
  // Besoins en eau
  besoinsEau: {
    type: DataTypes.STRING,
    allowNull: true
  },
  
  // Type de sol idéal
  typeSol: {
    type: DataTypes.STRING,
    allowNull: true
  },
  
  // Prévention des parasites
  preventionRavageurs: {
    type: DataTypes.TEXT,
    allowNull: true,
    field: 'preventionRavageurs'
  },
  
  // Informations sur les engrais
  engrais: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  timestamps: false,
  tableName: 'conseils_cultures'
});

module.exports = CultureAdvice;