// src/models/associations.js
const User = require('./User');
const Culture = require('./Culture');
const Observation = require('./Observation');

module.exports = () => {
  User.hasMany(Culture, { foreignKey: 'idUtilisateur' });
  Culture.belongsTo(User, { foreignKey: 'idUtilisateur' });

  Culture.hasMany(Observation, { foreignKey: 'idCulture', as: 'observations' });
  Observation.belongsTo(Culture, { foreignKey: 'idCulture', as: 'culture' });

  Observation.belongsTo(User, { foreignKey: 'idUtilisateur' });
};