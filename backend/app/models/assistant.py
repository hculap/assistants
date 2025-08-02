"""
Assistant model for storing AI assistant configurations.
"""

from datetime import datetime
from app import db


class Assistant(db.Model):
    """Model for AI assistants connected to n8n workflows."""
    
    __tablename__ = 'assistants'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    description = db.Column(db.Text)
    icon = db.Column(db.String(50))  # Icon identifier from catalog
    color = db.Column(db.String(7))  # Hex color code
    webhook_url = db.Column(db.String(500), nullable=False)  # Webhook URL for processing messages
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationships
    chats = db.relationship('Chat', backref='assistant', lazy=True, cascade='all, delete-orphan')
    
    def to_dict(self):
        """Convert assistant to dictionary for JSON response."""
        return {
            'id': self.id,
            'name': self.name,
            'description': self.description,
            'icon': self.icon,
            'color': self.color,
            'webhook_url': self.webhook_url,
            'created_at': self.created_at.strftime('%Y-%m-%dT%H:%M:%S.%fZ'),
            'chat_count': len(self.chats)
        }
    
    def __repr__(self):
        return f'<Assistant {self.name}>'