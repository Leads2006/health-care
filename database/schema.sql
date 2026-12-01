-- Intelligent Health Parameter Analysis Web Application
-- Database Schema Definition (MySQL)

CREATE DATABASE IF NOT EXISTS `intelligent_health_db` 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

USE `intelligent_health_db`;

-- 1. Users Table
CREATE TABLE IF NOT EXISTS `users` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(100) NOT NULL,
    `email` VARCHAR(150) NOT NULL UNIQUE,
    `password_hash` VARCHAR(255) NOT NULL,
    `age` INT NOT NULL,
    `gender` VARCHAR(20) NOT NULL,
    `is_admin` BOOLEAN DEFAULT FALSE,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_users_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Health Records Table
CREATE TABLE IF NOT EXISTS `health_records` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT NOT NULL,
    `height` FLOAT NOT NULL COMMENT 'Height in centimeters',
    `weight` FLOAT NOT NULL COMMENT 'Weight in kilograms',
    `systolic_bp` INT NOT NULL COMMENT 'Systolic Blood Pressure (mmHg)',
    `diastolic_bp` INT NOT NULL COMMENT 'Diastolic Blood Pressure (mmHg)',
    `heart_rate` INT NOT NULL COMMENT 'Heart Rate (bpm)',
    `spo2` FLOAT NOT NULL COMMENT 'Blood Oxygen Saturation (%)',
    `blood_glucose` FLOAT NOT NULL COMMENT 'Fasting/Current Blood Glucose (mg/dL)',
    `temperature` FLOAT NOT NULL COMMENT 'Body Temperature (°C)',
    `sleep_hours` FLOAT NOT NULL COMMENT 'Sleep duration in hours',
    `physical_activity` VARCHAR(50) NOT NULL COMMENT 'Sedentary, Light, Moderate, Active',
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `fk_health_records_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
    INDEX `idx_health_records_user_id` (`user_id`),
    INDEX `idx_health_records_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Health Analysis Table
CREATE TABLE IF NOT EXISTS `health_analysis` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `health_record_id` INT NOT NULL UNIQUE,
    `bmi` FLOAT NOT NULL,
    `bmi_status` VARCHAR(50) NOT NULL,
    `bp_status` VARCHAR(50) NOT NULL,
    `heart_rate_status` VARCHAR(50) NOT NULL,
    `spo2_status` VARCHAR(50) NOT NULL,
    `glucose_status` VARCHAR(50) NOT NULL,
    `temperature_status` VARCHAR(50) NOT NULL,
    `sleep_status` VARCHAR(50) NOT NULL,
    `activity_status` VARCHAR(50) NOT NULL,
    `overall_status` VARCHAR(50) NOT NULL,
    `analysis_summary` TEXT NOT NULL,
    `contributing_parameters` TEXT NULL COMMENT 'JSON string list of parameters needing attention',
    `suggestions` TEXT NULL COMMENT 'JSON string list of lifestyle suggestions',
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `fk_health_analysis_record` FOREIGN KEY (`health_record_id`) REFERENCES `health_records` (`id`) ON DELETE CASCADE,
    INDEX `idx_health_analysis_record_id` (`health_record_id`),
    INDEX `idx_health_analysis_overall_status` (`overall_status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Admin Users Table
CREATE TABLE IF NOT EXISTS `admin_users` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT NOT NULL UNIQUE,
    `role` VARCHAR(50) DEFAULT 'admin',
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `fk_admin_users_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
