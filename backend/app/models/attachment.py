"""
Attachment model for file uploads.
"""

from datetime import datetime
from app import db


class Attachment(db.Model):
    """Model for file attachments to messages."""
    
    __tablename__ = 'attachments'
    
    id = db.Column(db.Integer, primary_key=True)
    message_id = db.Column(db.Integer, db.ForeignKey('messages.id'), nullable=False)
    filename = db.Column(db.String(255), nullable=False)
    original_filename = db.Column(db.String(255), nullable=False)
    mime_type = db.Column(db.String(100))
    file_size = db.Column(db.Integer)  # Size in bytes
    file_path = db.Column(db.String(500), nullable=False)  # Relative path to file
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        """Convert attachment to dictionary for JSON response."""
        return {
            'id': self.id,
            'message_id': self.message_id,
            'filename': self.original_filename,
            'mime_type': self.mime_type,
            'file_size': self.file_size,
            'created_at': self.created_at.isoformat()
        }
    
    def __repr__(self):
        return f'<Attachment {self.id}: {self.original_filename}>'