"""
Tests for database models.
"""

import pytest
from app import db
from app.models import Assistant, Chat, Message, Attachment


def test_assistant_creation(app):
    """Test assistant model creation."""
    with app.app_context():
        assistant = Assistant(
            name='Test Assistant',
            description='Test description',
            icon='robot',
            color='#FF0000',
            workflow_id='workflow-123'
        )
        db.session.add(assistant)
        db.session.commit()
        
        assert assistant.id is not None
        assert assistant.name == 'Test Assistant'
        assert assistant.workflow_id == 'workflow-123'


def test_assistant_to_dict(app, sample_assistant):
    """Test assistant to_dict method."""
    with app.app_context():
        data = sample_assistant.to_dict()
        
        assert 'id' in data
        assert data['name'] == 'Test Assistant'
        assert data['workflow_id'] == 'test-workflow-123'
        assert 'created_at' in data
        assert 'chat_count' in data


def test_chat_creation(app, sample_assistant):
    """Test chat model creation."""
    with app.app_context():
        chat = Chat(
            assistant_id=sample_assistant.id,
            title='Test Chat'
        )
        db.session.add(chat)
        db.session.commit()
        
        assert chat.id is not None
        assert chat.assistant_id == sample_assistant.id
        assert chat.title == 'Test Chat'


def test_chat_title_generation(app, sample_chat):
    """Test automatic chat title generation."""
    with app.app_context():
        # Add a user message
        message = Message(
            chat_id=sample_chat.id,
            role='user',
            content='This is a test message that should be used for the title generation'
        )
        db.session.add(message)
        db.session.commit()
        
        # Generate title
        sample_chat.generate_title_from_first_message()
        db.session.commit()
        
        assert sample_chat.title == 'This is a test message that should be used for the title...'


def test_message_creation(app, sample_chat):
    """Test message model creation."""
    with app.app_context():
        message = Message(
            chat_id=sample_chat.id,
            role='user',
            content='Test message content'
        )
        db.session.add(message)
        db.session.commit()
        
        assert message.id is not None
        assert message.chat_id == sample_chat.id
        assert message.role == 'user'
        assert message.content == 'Test message content'
        assert message.status == 'completed'


def test_message_to_dict(app, sample_chat):
    """Test message to_dict method."""
    with app.app_context():
        message = Message(
            chat_id=sample_chat.id,
            role='assistant',
            content='Assistant response'
        )
        db.session.add(message)
        db.session.commit()
        
        data = message.to_dict()
        
        assert 'id' in data
        assert data['role'] == 'assistant'
        assert data['content'] == 'Assistant response'
        assert 'created_at' in data
        assert 'status' in data