const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const User = require('./User');

const Culture = sequelize.define('Culture', {
  // ID unique
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  
  // Référence à l'utilisateur qui possède cette culture
  idUtilisateur: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: User,
      key: 'id'
    }
  },
  
  // Type de plante cultivée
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
  
  // Nom du champ
  nomChamp: {
    type: DataTypes.STRING,
    allowNull: false
  },
  
  // Date de plantation
  dateplantation: {
    type: DataTypes.DATE,
    allowNull: false
  },
  
  // Date estimée de récolte (calculée automatiquement)
  dateRecolteEstimee: {
    type: DataTypes.DATE,
    allowNull: true
  },
  
  // Statut actuel de la culture
  statut: {
    type: DataTypes.ENUM('semis', 'croissance', 'maturite', 'recolte', 'termine'),
    defaultValue: 'semis'
  },
  
  // Surface du champ en m²
  surfaceChamp: {
    type: DataTypes.FLOAT,
    allowNull: true
  },
  
  // Latitude du champ
  latitude: {
    type: DataTypes.FLOAT,
    allowNull: true
  },
  
  // Longitude du champ
  longitude: {
    type: DataTypes.FLOAT,
    allowNull: true
  },
  
  // Notes supplémentaires (texte JSON)
  notes: {
    type: DataTypes.JSON,
    defaultValue: []
  }
}, {
  timestamps: true,
  tableName: 'cultures',
  createdAt:'dateCreation',
  updatedAt:'dateModification'
});

Culture.associate = (models) => {
  Culture.hasMany(models.Observation, {
    foreignKey: 'idCulture',
    as: 'observations'
  });
  Culture.belongsTo(User, { foreignKey: 'idUtilisateur' });
};

User.hasMany(Culture, { foreignKey: 'idUtilisateur' });

module.exports = Culture;