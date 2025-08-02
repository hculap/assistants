"""
Service for handling file uploads and storage.
"""

import os
import uuid
import mimetypes
from pathlib import Path
from werkzeug.utils import secure_filename
from werkzeug.datastructures import FileStorage
from flask import current_app
from app.models.attachment import Attachment


class FileService:
    """Service for handling file operations."""
    
    def __init__(self):
        self.allowed_extensions = None  # No restrictions per requirements
        self.max_file_size = None       # No size limit per requirements
    
    def save_file(self, file: FileStorage, message_id: int) -> Attachment:
        """
        Save uploaded file and create attachment record.
        
        Args:
            file: Uploaded file
            message_id: ID of the message this file belongs to
            
        Returns:
            Attachment model instance
            
        Raises:
            Exception: If file save fails
        """
        if not file or not file.filename:
            raise ValueError("No file provided")
        
        try:
            # Generate unique filename
            original_filename = file.filename
            file_extension = os.path.splitext(original_filename)[1].lower()
            unique_filename = f"{uuid.uuid4()}{file_extension}"
            
            # Determine file path
            upload_folder = current_app.config['UPLOAD_FOLDER']
            file_path = upload_folder / unique_filename
            
            # Ensure upload directory exists
            upload_folder.mkdir(parents=True, exist_ok=True)
            
            # Save file
            file.save(file_path)
            
            # Get file info
            file_size = file_path.stat().st_size
            mime_type = mimetypes.guess_type(original_filename)[0] or 'application/octet-stream'
            
            # Create attachment record
            attachment = Attachment(
                message_id=message_id,
                filename=unique_filename,
                original_filename=original_filename,
                mime_type=mime_type,
                file_size=file_size,
                file_path=str(file_path.relative_to(current_app.config['BASE_DIR']))
            )
            
            current_app.logger.info(
                f"File saved: {original_filename} -> {unique_filename} ({file_size} bytes)"
            )
            
            return attachment
            
        except Exception as e:
            current_app.logger.error(f"File save failed: {e}")
            # Clean up file if it was created
            if 'file_path' in locals() and file_path.exists():
                try:
                    file_path.unlink()
                except OSError:
                    pass
            raise Exception(f"File save failed: {str(e)}")
    
    def get_file_path(self, attachment: Attachment) -> Path:
        """Get full file path for an attachment."""
        return current_app.config['BASE_DIR'] / attachment.file_path
    
    def delete_file(self, attachment: Attachment) -> bool:
        """
        Delete file associated with attachment.
        
        Args:
            attachment: Attachment to delete
            
        Returns:
            True if deleted successfully, False otherwise
        """
        try:
            file_path = self.get_file_path(attachment)
            if file_path.exists():
                file_path.unlink()
                current_app.logger.info(f"File deleted: {attachment.filename}")
                return True
            else:
                current_app.logger.warning(f"File not found for deletion: {attachment.filename}")
                return False
        except Exception as e:
            current_app.logger.error(f"File deletion failed: {e}")
            return False
    
    def cleanup_temp_files(self, max_age_hours: int = 24):
        """
        Clean up temporary files older than specified age.
        
        Args:
            max_age_hours: Maximum age of temp files in hours
        """
        try:
            import time
            temp_folder = current_app.config['TEMP_FOLDER']
            current_time = time.time()
            max_age_seconds = max_age_hours * 3600
            
            if not temp_folder.exists():
                return
            
            deleted_count = 0
            for file_path in temp_folder.rglob('*'):
                if file_path.is_file():
                    file_age = current_time - file_path.stat().st_mtime
                    if file_age > max_age_seconds:
                        try:
                            file_path.unlink()
                            deleted_count += 1
                        except OSError as e:
                            current_app.logger.warning(f"Failed to delete temp file {file_path}: {e}")
            
            if deleted_count > 0:
                current_app.logger.info(f"Cleaned up {deleted_count} temporary files")
                
        except Exception as e:
            current_app.logger.error(f"Temp file cleanup failed: {e}")
    
    def get_upload_info(self) -> dict:
        """Get information about upload configuration."""
        return {
            'max_file_size': self.max_file_size,
            'allowed_extensions': self.allowed_extensions,
            'upload_folder': str(current_app.config['UPLOAD_FOLDER']),
            'temp_folder': str(current_app.config['TEMP_FOLDER'])
        }