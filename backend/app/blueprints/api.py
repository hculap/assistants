"""
Main API blueprint with all endpoints.
"""

import os
import uuid
from datetime import datetime
from flask import Blueprint, request, jsonify, current_app
from werkzeug.utils import secure_filename
from app import db
from app.models import Assistant, Chat, Message, Attachment
from app.services.n8n_service import N8nService
from app.services.whisper_service import WhisperService
from app.services.file_service import FileService

api_bp = Blueprint('api', __name__)
n8n_service = None  # Will be initialized with app context
whisper_service = WhisperService()
file_service = FileService()

def init_n8n_service(app):
    """Initialize n8n service with app context."""
    global n8n_service
    n8n_service = N8nService(app)


# Assistants endpoints
@api_bp.route('/assistants', methods=['GET'])
def get_assistants():
    """Get all assistants."""
    try:
        assistants = Assistant.query.order_by(Assistant.created_at.desc()).all()
        return jsonify([assistant.to_dict() for assistant in assistants])
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@api_bp.route('/assistants', methods=['POST'])
def create_assistant():
    """Create a new assistant."""
    try:
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['name', 'webhook_url']
        for field in required_fields:
            if not data.get(field):
                return jsonify({'error': f'Missing required field: {field}'}), 400
        
        # Check if assistant with same name already exists
        existing = Assistant.query.filter_by(name=data['name']).first()
        if existing:
            return jsonify({'error': 'Assistant with this name already exists'}), 409
        
        # Create new assistant
        assistant = Assistant(
            name=data['name'],
            description=data.get('description', ''),
            icon=data.get('icon'),
            color=data.get('color'),
            webhook_url=data['webhook_url']
        )
        
        db.session.add(assistant)
        db.session.commit()
        
        return jsonify(assistant.to_dict()), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@api_bp.route('/assistants/<int:assistant_id>', methods=['PUT'])
def update_assistant(assistant_id):
    """Update an existing assistant."""
    try:
        assistant = Assistant.query.get_or_404(assistant_id)
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['name', 'webhook_url']
        for field in required_fields:
            if not data.get(field):
                return jsonify({'error': f'Missing required field: {field}'}), 400
        
        # Check if assistant with same name already exists (excluding current assistant)
        existing = Assistant.query.filter_by(name=data['name']).filter(Assistant.id != assistant_id).first()
        if existing:
            return jsonify({'error': 'Assistant with this name already exists'}), 409
        
        # Update assistant
        assistant.name = data['name']
        assistant.description = data.get('description', '')
        assistant.icon = data.get('icon')
        assistant.color = data.get('color')
        assistant.webhook_url = data['webhook_url']
        
        db.session.commit()
        
        return jsonify(assistant.to_dict()), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@api_bp.route('/assistants/<int:assistant_id>', methods=['DELETE'])
def delete_assistant(assistant_id):
    """Delete an assistant and all its chats."""
    try:
        assistant = Assistant.query.get_or_404(assistant_id)
        
        # Delete the assistant (cascade will handle chats, messages, and attachments)
        db.session.delete(assistant)
        db.session.commit()
        
        return jsonify({'message': 'Assistant deleted successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


# Chats endpoints
@api_bp.route('/chats', methods=['GET'])
def get_chats():
    """Get chats, optionally filtered by assistant."""
    try:
        assistant_id = request.args.get('assistantId', type=int)
        
        query = Chat.query
        if assistant_id:
            query = query.filter_by(assistant_id=assistant_id)
        
        # Pagination
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        
        chats = query.order_by(Chat.created_at.desc()).paginate(
            page=page, per_page=per_page, error_out=False
        )
        
        return jsonify({
            'chats': [chat.to_dict() for chat in chats.items],
            'total': chats.total,
            'pages': chats.pages,
            'current_page': chats.page,
            'has_next': chats.has_next,
            'has_prev': chats.has_prev
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@api_bp.route('/chats/<int:chat_id>', methods=['DELETE'])
def delete_chat(chat_id):
    """Delete a chat and all its messages."""
    try:
        chat = Chat.query.get_or_404(chat_id)
        
        # Delete the chat (cascade will handle messages and attachments)
        db.session.delete(chat)
        db.session.commit()
        
        return jsonify({'message': 'Chat deleted successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


# Messages endpoints
@api_bp.route('/messages/<int:chat_id>', methods=['GET'])
def get_messages(chat_id):
    """Get messages for a specific chat."""
    try:
        # Verify chat exists
        chat = Chat.query.get_or_404(chat_id)
        
        # Support polling with 'since' parameter
        since = request.args.get('since')
        query = Message.query.filter_by(chat_id=chat_id)
        
        if since:
            try:
                since_datetime = datetime.fromisoformat(since.replace('Z', '+00:00'))
                query = query.filter(Message.created_at > since_datetime)
            except ValueError:
                return jsonify({'error': 'Invalid since parameter format'}), 400
        
        messages = query.order_by(Message.created_at.asc()).all()
        
        return jsonify({
            'chat': chat.to_dict(),
            'messages': [message.to_dict() for message in messages]
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@api_bp.route('/messages', methods=['POST'])
def send_message():
    """Send a new message."""
    try:
        # Handle multipart form data (for files) or JSON
        if request.content_type and 'multipart/form-data' in request.content_type:
            data = request.form.to_dict()
            files = request.files
        else:
            data = request.get_json() or {}
            files = {}
        
        # Extract parameters
        chat_id = data.get('chatId')
        if chat_id:
            try:
                chat_id = int(chat_id)
            except (ValueError, TypeError):
                return jsonify({'error': 'Invalid chatId format'}), 400
        
        assistant_id = data.get('assistantId')
        if assistant_id:
            try:
                assistant_id = int(assistant_id)
            except (ValueError, TypeError):
                return jsonify({'error': 'Invalid assistantId format'}), 400
        
        content = data.get('content', '').strip()
        
        # Validate inputs
        if not assistant_id:
            return jsonify({'error': 'assistantId is required'}), 400
        
        assistant = Assistant.query.get_or_404(assistant_id)
        
        # Create or get chat
        if chat_id:
            chat = Chat.query.get_or_404(chat_id)
            if chat.assistant_id != assistant_id:
                return jsonify({'error': 'Chat does not belong to this assistant'}), 400
        else:
            # Create new chat
            chat = Chat(assistant_id=assistant_id)
            db.session.add(chat)
            db.session.flush()  # Get the ID
        
        # Handle audio transcription if present
        transcribed_text = ''
        if 'audio' in files:
            audio_file = files['audio']
            if audio_file.filename:
                try:
                    transcribed_text = whisper_service.transcribe_audio(audio_file)
                    if transcribed_text:
                        content = f"{content} {transcribed_text}".strip()
                except Exception as e:
                    current_app.logger.error(f"Audio transcription failed: {e}")
                    return jsonify({'error': 'Audio transcription failed'}), 500
        
        # Validate we have some content
        if not content and not files:
            return jsonify({'error': 'Message content, files, or audio is required'}), 400
        
        # Create user message
        user_message = Message(
            chat_id=chat.id,
            role='user',
            content=content
        )
        db.session.add(user_message)
        db.session.flush()  # Get the ID
        
        # Handle file attachments
        attachments = []
        for file_key in files:
            if file_key != 'audio':  # Audio is handled separately
                file = files[file_key]
                if file.filename:
                    try:
                        attachment = file_service.save_file(file, user_message.id)
                        attachments.append(attachment)
                        db.session.add(attachment)
                    except Exception as e:
                        current_app.logger.error(f"File upload failed: {e}")
                        return jsonify({'error': f'File upload failed: {str(e)}'}), 500
        
        # Generate chat title if it's the first message
        if not chat.title:
            chat.generate_title_from_first_message()
        
        db.session.commit()
        
        # Send to n8n asynchronously and return immediately
        try:
            current_app.logger.info(f"Calling n8n service for assistant {assistant.id}")
            n8n_service.send_message_async(assistant, chat, user_message, attachments)
            current_app.logger.info("N8N service call completed")
        except Exception as e:
            current_app.logger.error(f"n8n integration failed: {e}")
            # Don't fail the request - message is saved, just n8n failed
        
        return jsonify({
            'message': user_message.to_dict(),
            'chat': chat.to_dict(),
            'status': 'sent',
            'transcribed_text': transcribed_text if transcribed_text else None
        }), 202
        
    except Exception as e:
        db.session.rollback()
        current_app.logger.error(f"Send message failed: {e}")
        return jsonify({'error': str(e)}), 500


# Error handlers
@api_bp.errorhandler(404)
def not_found(error):
    return jsonify({'error': 'Resource not found'}), 404


@api_bp.errorhandler(400)
def bad_request(error):
    return jsonify({'error': 'Bad request'}), 400


@api_bp.errorhandler(500)
def internal_error(error):
    db.session.rollback()
    return jsonify({'error': 'Internal server error'}), 500