-- Pasaydan Seva Prakalp - database schema
-- Run once on a new MySQL 8+ server:  mysql -u root -p < database/schema.sql
-- Safe to run again: every statement uses IF NOT EXISTS.

CREATE DATABASE IF NOT EXISTS psp
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE psp;

-- Volunteer applications (from the volunteer form)
-- One application per email address (unique index).
CREATE TABLE IF NOT EXISTS volunteers (
  id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(80)  NOT NULL,
  email      VARCHAR(120) NOT NULL,
  number     VARCHAR(15)  NOT NULL,   -- text, so a leading 0 or +91 is kept
  address    VARCHAR(200) NOT NULL,
  about      TEXT         NOT NULL,
  skills     VARCHAR(255) NOT NULL,
  message    TEXT         NOT NULL,
  handled    TINYINT(1)   NOT NULL DEFAULT 0,   -- 0 = pending, 1 = handled (admin page)
  created_at TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_email (email)
);

-- Contact messages (from the contact form)
-- The same person may write more than once, so email is indexed but not unique.
CREATE TABLE IF NOT EXISTS contacts (
  id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  first_name VARCHAR(60)  NOT NULL,
  last_name  VARCHAR(60)  NOT NULL,
  email      VARCHAR(120) NOT NULL,
  number     VARCHAR(15)  NOT NULL,
  message    TEXT         NOT NULL,
  handled    TINYINT(1)   NOT NULL DEFAULT 0,   -- 0 = pending, 1 = handled (admin page)
  created_at TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_contact_email (email)
);
