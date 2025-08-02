"""
Chat model for conversation threads.
"""

from datetime import datetime
from app import db


class Chat(db.Model):
    """Model for chat conversation threads."""
    
    __tablename__ = 'chats'
    
    id = db.Column(db.Integer, primary_key=True)
    assistant_id = db.Column(db.Integer, db.ForeignKey('assistants.id'), nullable=False)
    title = db.Column(db.String(200))  # Generated from first message or manual
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationships
    messages = db.relationship('Message', backref='chat', lazy=True, 
                             cascade='all, delete-orphan', order_by='Message.created_at')
    
    def to_dict(self, include_messages=False):
        """Convert chat to dictionary for JSON response."""
        result = {
            'id': self.id,
            'assistant_id': self.assistant_id,
            'title': self.title,
            'created_at': self.created_at.strftime('%Y-%m-%dT%H:%M:%S.%fZ'),
            'message_count': len(self.messages),
            'last_message_at': self.messages[-1].created_at.strftime('%Y-%m-%dT%H:%M:%S.%fZ') if self.messages else None
        }
        
        if include_messages:
            result['messages'] = [msg.to_dict() for msg in self.messages]
        
        return result
    
    def generate_title_from_first_message(self):
        """Generate title from first user message (first 60 chars)."""
        if self.messages:
            first_message = next((msg for msg in self.messages if msg.role == 'user'), None)
            if first_message and first_message.content:
                self.title = first_message.content[:60].strip()
                if len(first_message.content) > 60:
                    self.title += '...'
    
    def __repr__(self):
        return f'<Chat {self.id}: {self.title}>'