SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS restaurant_turcesc
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE restaurant_turcesc;

DROP TABLE IF EXISTS comenzi;
DROP TABLE IF EXISTS categorii;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nume VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  parola_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE categorii (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nume VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE comenzi (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  categorie_id INT UNSIGNED NULL,
  titlu VARCHAR(100) NOT NULL,
  gata BOOLEAN NOT NULL DEFAULT FALSE,
  zona ENUM('grill', 'cuptor', 'desert') NOT NULL DEFAULT 'grill',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_comenzi_user
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_comenzi_categorie
    FOREIGN KEY (categorie_id) REFERENCES categorii (id) ON DELETE SET NULL,
  INDEX idx_comenzi_user (user_id)
);

-- Date inițiale
INSERT INTO categorii (nume) VALUES ('Fel principal'), ('Aperitiv'), ('Desert'), ('Băuturi');

-- Etapa 10: utilizator demo; autentificarea vine în Etapa 11
INSERT INTO users (id, nume, email, parola_hash)
VALUES (1, 'Bucătar Șef Demo', 'demo@restaurant.local', 'not-set-until-s11');

INSERT INTO comenzi (user_id, categorie_id, titlu, gata, zona) VALUES
  (1, 1, 'Adana Kebab cu ardei copt', FALSE, 'grill'),
  (1, 1, 'Pide cu vită și cașcaval (Kashar)', TRUE, 'cuptor'),
  (1, 3, 'Künefe cu fistic de Antep', FALSE, 'desert'),
  (1, 1, 'Tavuk Şiş (Frigărui de pui la grill)', FALSE, 'grill'),
  (1, NULL, 'Lahmacun cu verdețuri și lămâie', TRUE, 'cuptor');