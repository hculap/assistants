"""
Message model for chat messages.
"""

from datetime import datetime
from app import db


class Message(db.Model):
    """Model for individual chat messages."""
    
    __tablename__ = 'messages'
    
    id = db.Column(db.Integer, primary_key=True)
    chat_id = db.Column(db.Integer, db.ForeignKey('chats.id'), nullable=False)
    role = db.Column(db.Enum('user', 'assistant', 'system', name='message_roles'), nullable=False)
    content = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # For tracking n8n processing status
    status = db.Column(db.Enum('pending', 'processing', 'completed', 'error', name='message_status'), 
                      default='completed')
    n8n_execution_id = db.Column(db.String(100))  # For tracking n8n workflow execution
    
    # Relationships
    attachments = db.relationship('Attachment', backref='message', lazy=True, 
                                cascade='all, delete-orphan')
    
    def to_dict(self, include_attachments=True):
        """Convert message to dictionary for JSON response."""
        result = {
            'id': self.id,
            'chat_id': self.chat_id,
            'role': self.role,
            'content': self.content,
            'created_at': self.created_at.strftime('%Y-%m-%dT%H:%M:%S.%fZ'),
            'status': self.status
        }
        
        if include_attachments and self.attachments:
            result['attachments'] = [att.to_dict() for att in self.attachments]
        
        return result
    
    def __repr__(self):
        return f'<Message {self.id}: {self.role}>'