#!/usr/bin/env python3
"""
Entry point for the Home Chat Assistants Flask application.
"""

import os
from app import create_app

app = create_app()

if __name__ == '__main__':
    # Development server configuration
    debug = os.getenv('FLASK_ENV') == 'development'
    port = int(os.getenv('PORT', 5000))
    host = os.getenv('HOST', '0.0.0.0')
    
    app.run(
        debug=debug,
        host=host,
        port=port,
        threaded=True
    )