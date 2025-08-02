"""
Tests for API endpoints.
"""

import json
import pytest
from app.models import Assistant, Chat, Message


def test_health_check(client):
    """Test health check endpoint."""
    response = client.get('/health')
    assert response.status_code == 200
    
    data = response.get_json()
    assert data['status'] == 'healthy'
    assert data['service'] == 'home-chat-assistants'


def test_get_assistants_empty(client):
    """Test getting assistants when none exist."""
    response = client.get('/api/assistants')
    assert response.status_code == 200
    
    data = response.get_json()
    assert data == []


def test_create_assistant(client):
    """Test creating a new assistant."""
    assistant_data = {
        'name': 'Test Assistant',
        'description': 'A test assistant',
        'icon': 'robot',
        'color': '#3B82F6',
        'workflow_id': 'test-workflow-123'
    }
    
    response = client.post(
        '/api/assistants',
        data=json.dumps(assistant_data),
        content_type='application/json'
    )
    
    assert response.status_code == 201
    data = response.get_json()
    assert data['name'] == 'Test Assistant'
    assert data['workflow_id'] == 'test-workflow-123'


def test_create_assistant_missing_fields(client):
    """Test creating assistant with missing required fields."""
    assistant_data = {
        'description': 'Missing name and workflow_id'
    }
    
    response = client.post(
        '/api/assistants',
        data=json.dumps(assistant_data),
        content_type='application/json'
    )
    
    assert response.status_code == 400
    data = response.get_json()
    assert 'error' in data


def test_create_duplicate_assistant(client, sample_assistant):
    """Test creating assistant with duplicate name."""
    assistant_data = {
        'name': 'Test Assistant',  # Same as sample_assistant
        'workflow_id': 'different-workflow'
    }
    
    response = client.post(
        '/api/assistants',
        data=json.dumps(assistant_data),
        content_type='application/json'
    )
    
    assert response.status_code == 409
    data = response.get_json()
    assert 'already exists' in data['error']


def test_get_assistants_with_data(client, sample_assistant):
    """Test getting assistants when data exists."""
    response = client.get('/api/assistants')
    assert response.status_code == 200
    
    data = response.get_json()
    assert len(data) == 1
    assert data[0]['name'] == 'Test Assistant'


def test_get_chats_empty(client):
    """Test getting chats when none exist."""
    response = client.get('/api/chats')
    assert response.status_code == 200
    
    data = response.get_json()
    assert data['chats'] == []
    assert data['total'] == 0


def test_get_chats_by_assistant(client, sample_chat):
    """Test getting chats filtered by assistant."""
    response = client.get(f'/api/chats?assistantId={sample_chat.assistant_id}')
    assert response.status_code == 200
    
    data = response.get_json()
    assert len(data['chats']) == 1
    assert data['chats'][0]['assistant_id'] == sample_chat.assistant_id


def test_get_messages_invalid_chat(client):
    """Test getting messages for non-existent chat."""
    response = client.get('/api/messages/999')
    assert response.status_code == 404


def test_send_message_missing_assistant(client):
    """Test sending message without assistant ID."""
    message_data = {
        'content': 'Test message'
    }
    
    response = client.post(
        '/api/messages',
        data=json.dumps(message_data),
        content_type='application/json'
    )
    
    assert response.status_code == 400
    data = response.get_json()
    assert 'assistantId is required' in data['error']


def test_delete_chat_success(client, sample_chat):
    """Test deleting a chat successfully."""
    response = client.delete(f'/api/chats/{sample_chat.id}')
    assert response.status_code == 200
    
    data = response.get_json()
    assert data['message'] == 'Chat deleted successfully'


def test_delete_chat_not_found(client):
    """Test deleting a non-existent chat."""
    response = client.delete('/api/chats/999')
    assert response.status_code == 404


def test_update_assistant_success(client, sample_assistant):
    """Test updating an assistant successfully."""
    update_data = {
        'name': 'Updated Assistant',
        'description': 'Updated description',
        'icon': '🎯',
        'color': '#10B981',
        'workflow_id': 'updated-workflow-123'
    }
    
    response = client.put(
        f'/api/assistants/{sample_assistant.id}',
        data=json.dumps(update_data),
        content_type='application/json'
    )
    
    assert response.status_code == 200
    data = response.get_json()
    assert data['name'] == 'Updated Assistant'
    assert data['description'] == 'Updated description'
    assert data['icon'] == '🎯'
    assert data['color'] == '#10B981'


def test_update_assistant_missing_fields(client, sample_assistant):
    """Test updating assistant with missing required fields."""
    update_data = {
        'description': 'Missing name and workflow_id'
    }
    
    response = client.put(
        f'/api/assistants/{sample_assistant.id}',
        data=json.dumps(update_data),
        content_type='application/json'
    )
    
    assert response.status_code == 400
    data = response.get_json()
    assert 'error' in data


def test_update_assistant_not_found(client):
    """Test updating a non-existent assistant."""
    update_data = {
        'name': 'Test Assistant',
        'workflow_id': 'test-workflow'
    }
    
    response = client.put(
        '/api/assistants/999',
        data=json.dumps(update_data),
        content_type='application/json'
    )
    
    assert response.status_code == 404