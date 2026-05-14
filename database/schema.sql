DROP DATABASE IF EXISTS tantsaha_connect_db;
CREATE DATABASE tantsaha_connect_db;

\c tantsaha_connect_db;

CREATE TABLE utilisateurs (
  id SERIAL PRIMARY KEY,
  nom VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  motdepasse VARCHAR(255) NOT NULL,
  telephone VARCHAR(20),
  langue VARCHAR(10) DEFAULT 'mg' CHECK (langue IN ('mg', 'fr', 'en')),
  region VARCHAR(100) NOT NULL,
  latitude DECIMAL(10, 6),
  longitude DECIMAL(10, 6),
  "dateCreation" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "dateModification" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_utilisateurs_email ON utilisateurs(email);

CREATE TABLE reinitialisation_motdepasse (
  id SERIAL PRIMARY KEY,
  "idUtilisateur" INTEGER NOT NULL REFERENCES utilisateurs(id) ON DELETE CASCADE,
  token VARCHAR(255) NOT NULL UNIQUE,
  "dateCreation" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "dateExpiration" TIMESTAMP NOT NULL,
  utilise BOOLEAN DEFAULT FALSE
);

CREATE INDEX idx_reinit_token ON reinitialisation_motdepasse(token);
CREATE INDEX idx_reinit_utilisateur ON reinitialisation_motdepasse("idUtilisateur");

CREATE TABLE cultures (
  id SERIAL PRIMARY KEY,
  "idUtilisateur" INTEGER NOT NULL REFERENCES utilisateurs(id) ON DELETE CASCADE,
  "typeculture" VARCHAR(50) NOT NULL CHECK ("typeculture" IN (
    'riz', 'mais', 'carotte', 'tomate', 'haricot', 
    'manioc', 'arachide', 'oignon', 'patate_douce'
  )),
  "nomChamp" VARCHAR(100) NOT NULL,
  "dateplantation" DATE NOT NULL,
  "dateRecolteEstimee" DATE,
  statut VARCHAR(50) DEFAULT 'semis' CHECK (statut IN (
    'semis', 'croissance', 'maturite', 'recolte', 'termine'
  )),
  "surfaceChamp" DECIMAL(10, 2),
  latitude DECIMAL(10, 6),
  longitude DECIMAL(10, 6),
  notes JSONB DEFAULT '[]',
  "dateCreation" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "dateModification" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_cultures_utilisateur_statut ON cultures("idUtilisateur", statut);
CREATE INDEX idx_cultures_dateplantation ON cultures("dateplantation");

CREATE TABLE conseils_cultures (
  id SERIAL PRIMARY KEY,
  "typeculture" VARCHAR(50) NOT NULL CHECK ("typeculture" IN (
    'riz', 'mais', 'carotte', 'tomate', 'haricot', 
    'manioc', 'arachide', 'oignon', 'patate_douce'
  )),
  etape VARCHAR(50) NOT NULL CHECK (etape IN (
    'preparation', 'semis', 'croissance', 'floraison', 'maturite', 'recolte'
  )),
  "conseilMg" TEXT NOT NULL,
  "conseilFr" TEXT,
  icone VARCHAR(100) DEFAULT 'fas fa-leaf',
  priorite INTEGER DEFAULT 0,
  duree VARCHAR(100),
  "besoinsEau" VARCHAR(200),
  "typeSol" VARCHAR(100),
  "preventionRavageurs" TEXT,
  engrais TEXT,
  "dateCreation" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "dateModification" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_conseils_type_etape ON conseils_cultures("typeculture", etape);

CREATE TABLE observations (
  id SERIAL PRIMARY KEY,
  "idUtilisateur" INTEGER NOT NULL REFERENCES utilisateurs(id) ON DELETE CASCADE,
  "idCulture" INTEGER NOT NULL REFERENCES cultures(id) ON DELETE CASCADE,
  date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  type VARCHAR(50) NOT NULL CHECK (type IN (
    'pluie', 'ravageur', 'maladie', 'arrosage', 'fertilisation', 'observation'
  )),
  description TEXT NOT NULL,
  severite VARCHAR(20) CHECK (severite IN ('faible', 'moyen', 'grave')),
  "urlImage" VARCHAR(255),
  "dateCreation" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "dateModification" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_observations_utilisateur_culture ON observations("idUtilisateur", "idCulture");
CREATE INDEX idx_observations_date ON observations(date DESC);

CREATE TABLE file_attente (
  id SERIAL PRIMARY KEY,
  "idUtilisateur" INTEGER NOT NULL REFERENCES utilisateurs(id) ON DELETE CASCADE,
  type VARCHAR(50) NOT NULL CHECK (type IN (
    'creer_culture', 'modifier_culture', 'supprimer_culture',
    'creer_observation', 'modifier_observation', 'supprimer_observation'
  )),
  donnees JSONB NOT NULL,
  etat VARCHAR(50) DEFAULT 'en_attente' CHECK (etat IN (
    'en_attente', 'en_cours', 'succes', 'erreur'
  )),
  tentatives INTEGER DEFAULT 0,
  "derniereErreur" TEXT,
  "dateCreation" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "dateModification" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "dateSynchro" TIMESTAMP
);

CREATE INDEX idx_file_attente_utilisateur_etat ON file_attente("idUtilisateur", etat);
CREATE INDEX idx_file_attente_etat ON file_attente(etat);

CREATE TABLE cache_meteo (
  id SERIAL PRIMARY KEY,
  latitude DECIMAL(10, 6) NOT NULL,
  longitude DECIMAL(10, 6) NOT NULL,
  region VARCHAR(100),
  donnees JSONB NOT NULL,
  "dateCache" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "dateExpiration" TIMESTAMP,
  UNIQUE(latitude, longitude)
);

CREATE INDEX idx_cache_meteo_localisation ON cache_meteo(latitude, longitude);
CREATE INDEX idx_cache_meteo_expiration ON cache_meteo("dateExpiration");
