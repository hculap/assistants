"""
Test configuration and fixtures.
"""

import pytest
import tempfile
import os
from app import create_app, db
from app.models import Assistant, Chat, Message, Attachment


@pytest.fixture
def app():
    """Create application for testing."""
    # Create temporary database
    db_fd, db_path = tempfile.mkstemp()
    
    app = create_app('testing')
    app.config['SQLALCHEMY_DATABASE_URI'] = f'sqlite:///{db_path}'
    app.config['TESTING'] = True
    
    with app.app_context():
        db.create_all()
        yield app
        db.drop_all()
    
    os.close(db_fd)
    os.unlink(db_path)


@pytest.fixture
def client(app):
    """Create test client."""
    return app.test_client()


@pytest.fixture
def runner(app):
    """Create test CLI runner."""
    return app.test_cli_runner()


@pytest.fixture
def sample_assistant(app):
    """Create sample assistant for testing."""
    with app.app_context():
        assistant = Assistant(
            name='Test Assistant',
            description='A test assistant',
            icon='robot',
            color='#3B82F6',
            workflow_id='test-workflow-123'
        )
        db.session.add(assistant)
        db.session.commit()
        return assistant


@pytest.fixture
def sample_chat(app, sample_assistant):
    """Create sample chat for testing."""
    with app.app_context():
        # Ensure the assistant is bound to the current session
        assistant = db.session.merge(sample_assistant)
        chat = Chat(
            assistant_id=assistant.id,
            title='Test Chat'
        )
        db.session.add(chat)
        db.session.commit()
        return chat