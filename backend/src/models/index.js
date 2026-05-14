// models/index.js
const fs = require('fs');
const path = require('path');
const Sequelize = require('sequelize');
const basename = path.basename(__filename);

// Charge la config (adapte selon ton projet)
const config = require('../config/database');   // ← adapte le chemin/nom

const db = {};

let sequelize = new Sequelize(
  config.database,
  config.username,
  config.password,
  config
);

// Charge tous les fichiers .js du dossier models (sauf index.js)
fs
  .readdirSync(__dirname)
  .filter(file => {
    return (
      file.indexOf('.') !== 0 &&
      file !== basename &&
      file.slice(-3) === '.js'
    );
  })
  .forEach(file => {
    const modelDef = require(path.join(__dirname, file));
    const model = modelDef(sequelize, Sequelize.DataTypes);
    db[model.name] = model;
  });

// 1. D'abord les modèles "parents" (User, Culture)
if (db.User && db.User.associate) {
  db.User.associate(db);
}

if (db.Culture && db.Culture.associate) {
  db.Culture.associate(db);
}

// 2. Ensuite les modèles "enfants" qui référencent les parents
if (db.Observation && db.Observation.associate) {
  db.Observation.associate(db);
}


db.sequelize = sequelize;

module.exports = db;