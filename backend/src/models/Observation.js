const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const User = require('./User');
const Culture = require('./Culture');

const Observation = sequelize.define('Observation', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  
  // Référence à l'utilisateur
  idUtilisateur: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'idUtilisateur',
    references: {
      model: User,
      key: 'id'
    }
  },
  
  // Référence à la culture observée
  idCulture: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'idCulture',
    references: {
      model: Culture,
      key: 'id'
    }
  },
  
  // Date de l'observation
  date: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  
  // Type d'observation
  type: {
    type: DataTypes.ENUM('pluie', 'ravageur', 'maladie', 'arrosage', 'fertilisation', 'observation'),
    allowNull: false
  },
  
  // Description détaillée
  description: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  
  // Niveau de sévérité (si applicable)
  severite: {
    type: DataTypes.ENUM('faible', 'moyen', 'grave'),
    allowNull: true
  },
  
  // URL de l'image (si disponible)
  urlImage: {
    type: DataTypes.STRING,
    allowNull: true,
  }
}, {
  timestamps: false,
  tableName: 'observations',
  underscored: false,
});

// Relations
Observation.associate = (models) => {
  Observation.belongsTo(models.User, { foreignKey: 'idUtilisateur' });
  Observation.belongsTo(models.Culture, {
    foreignKey: 'idCulture',   
    as: 'culture'              
  });
};

module.exports = Observation;