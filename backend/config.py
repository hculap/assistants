"""
Configuration settings for the Home Chat Assistants application.
"""

import os
from pathlib import Path

class Config:
    """Base configuration class."""
    
    # Flask configuration
    SECRET_KEY = os.getenv('SECRET_KEY', 'dev-secret-key-change-in-production')
    FLASK_APP = os.getenv('FLASK_APP', 'app')
    
    # Database configuration
    SQLALCHEMY_DATABASE_URI = os.getenv(
        'DB_DSN', 
        'postgresql://assistants_user:assistants_pass@localhost:5432/assistants_db'
    )
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    
    # n8n integration
    N8N_WEBHOOK_BASE = os.getenv('N8N_WEBHOOK_BASE', 'http://localhost:5678')
    USE_TEST_WEBHOOKS = os.getenv('USE_TEST_WEBHOOKS', 'false')
    
    # Storage configuration
    BASE_DIR = Path(__file__).parent
    UPLOAD_FOLDER = BASE_DIR / 'uploads'
    TEMP_FOLDER = BASE_DIR / 'temp'
    AUDIO_TEMP_FOLDER = TEMP_FOLDER / 'audio'
    
    # Polling configuration
    POLL_INTERVAL = int(os.getenv('POLL_INTERVAL', '2'))
    
    # File upload limits (None = no limit as per requirements)
    MAX_CONTENT_LENGTH = None
    
    # CORS configuration
    CORS_ORIGINS = ['http://localhost:3000', 'http://raspberry.local:9000']
    
    # Create directories if they don't exist
    UPLOAD_FOLDER.mkdir(exist_ok=True)
    TEMP_FOLDER.mkdir(exist_ok=True)
    AUDIO_TEMP_FOLDER.mkdir(exist_ok=True)


class DevelopmentConfig(Config):
    """Development configuration."""
    DEBUG = True
    FLASK_ENV = 'development'


class ProductionConfig(Config):
    """Production configuration."""
    DEBUG = False
    FLASK_ENV = 'production'


class TestingConfig(Config):
    """Testing configuration."""
    TESTING = True
    SQLALCHEMY_DATABASE_URI = 'sqlite:///:memory:'
    WTF_CSRF_ENABLED = False


# Configuration mapping
config = {
    'development': DevelopmentConfig,
    'production': ProductionConfig,
    'testing': TestingConfig,
    'default': DevelopmentConfig
}