-- NAGRIK Platform Database Schema

CREATE DATABASE IF NOT EXISTS nagrik_db;
USE nagrik_db;

CREATE TABLE IF NOT EXISTS users (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  uuid CHAR(36) NOT NULL UNIQUE,
  email VARCHAR(255) UNIQUE,
  phone VARCHAR(20) UNIQUE,
  password_hash VARCHAR(255),
  role ENUM('citizen', 'admin', 'department') DEFAULT 'citizen',
  department_id INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  is_anonymous BOOLEAN DEFAULT FALSE,
  FOREIGN KEY (department_id) REFERENCES departments(id)
);

CREATE TABLE IF NOT EXISTS departments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  code VARCHAR(10) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS complaints (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  complaint_id VARCHAR(20) NOT NULL UNIQUE, -- e.g., NGK-2026-XXXX
  user_id BIGINT,
  latitude DECIMAL(9,6) NOT NULL,
  longitude DECIMAL(9,6) NOT NULL,
  location POINT SRID 4326 NOT NULL, -- Spatial index column
  city VARCHAR(100),
  state VARCHAR(100),
  area VARCHAR(100),
  category VARCHAR(100),
  confidence DECIMAL(5,2),
  priority ENUM('Low','Medium','High','Emergency') NOT NULL,
  status ENUM('Submitted','Under Review','In Progress','Resolved','Community Verification','Closed','Reopened') NOT NULL DEFAULT 'Submitted',
  department_id INT,
  sla_deadline DATETIME,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (department_id) REFERENCES departments(id)
);

CREATE TABLE IF NOT EXISTS complaint_media (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  complaint_id BIGINT NOT NULL,
  type ENUM('photo','video','audio') NOT NULL,
  url VARCHAR(500) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (complaint_id) REFERENCES complaints(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS community_verifications (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  complaint_id BIGINT NOT NULL,
  user_id BIGINT,
  verdict ENUM('Fixed','Not Fixed') NOT NULL,
  proof_url VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (complaint_id) REFERENCES complaints(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Spatial index for geographic clustering and heatmaps
ALTER TABLE complaints ADD SPATIAL INDEX(location);
