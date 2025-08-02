-- Initialize databases for Home Chat Assistants, n8n, and NocoDB
-- This script runs when PostgreSQL container starts for the first time

-- Create database and user for n8n
CREATE DATABASE n8n_db;
CREATE USER n8n_user WITH ENCRYPTED PASSWORD 'secure_n8n_password_123';
GRANT ALL PRIVILEGES ON DATABASE n8n_db TO n8n_user;

-- Grant n8n user permission to create tables
\c n8n_db;
GRANT ALL ON SCHEMA public TO n8n_user;

-- Create database and user for NocoDB
\c postgres;
CREATE DATABASE nocodb_db;
CREATE USER nocodb_user WITH ENCRYPTED PASSWORD 'secure_nocodb_password_123';
GRANT ALL PRIVILEGES ON DATABASE nocodb_db TO nocodb_user;

-- Grant NocoDB user permission to create tables
\c nocodb_db;
GRANT ALL ON SCHEMA public TO nocodb_user;