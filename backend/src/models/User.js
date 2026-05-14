// src/models/User.js
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Utilisateur = sequelize.define(
  'Utilisateur',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    nom: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    motdepasse: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    region: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    langue: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'mg',
    },
  },
  {
    tableName: 'utilisateurs', // nom exact de la table dans PostgreSQL
    timestamps: false,
  }
);

module.exports = Utilisateur;
