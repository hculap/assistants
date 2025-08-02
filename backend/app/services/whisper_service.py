"""
Service for audio transcription using OpenAI Whisper.
"""

import os
import tempfile
from werkzeug.datastructures import FileStorage
from flask import current_app

try:
    import whisper
    WHISPER_AVAILABLE = True
except ImportError as e:
    current_app.logger.warning(f"Whisper not available: {e}")
    WHISPER_AVAILABLE = False


class WhisperService:
    """Service for handling audio transcription."""
    
    def __init__(self):
        self.model = None
        self.model_name = 'base'  # Use base model for RPi compatibility
    
    def _load_model(self):
        """Lazy load Whisper model."""
        if self.model is None:
            current_app.logger.info(f"Loading Whisper model: {self.model_name}")
            try:
                self.model = whisper.load_model(self.model_name)
                current_app.logger.info("Whisper model loaded successfully")
            except Exception as e:
                current_app.logger.error(f"Failed to load Whisper model: {e}")
                raise
    
    def transcribe_audio(self, audio_file: FileStorage) -> str:
        """
        Transcribe audio file to text.
        
        Args:
            audio_file: Uploaded audio file
            
        Returns:
            Transcribed text
            
        Raises:
            Exception: If transcription fails
        """
        if not WHISPER_AVAILABLE:
            raise Exception("Audio transcription not available - Whisper not installed")
            
        if not audio_file or not audio_file.filename:
            raise ValueError("No audio file provided")
        
        # Create temporary file
        temp_path = None
        try:
            # Save uploaded file to temporary location
            temp_fd, temp_path = tempfile.mkstemp(
                suffix=os.path.splitext(audio_file.filename)[1],
                dir=current_app.config['AUDIO_TEMP_FOLDER']
            )
            
            with os.fdopen(temp_fd, 'wb') as tmp_file:
                audio_file.save(tmp_file)
            
            # Load model if not already loaded
            self._load_model()
            
            # Transcribe audio
            current_app.logger.info(f"Transcribing audio file: {audio_file.filename}")
            result = self.model.transcribe(temp_path)
            
            transcribed_text = result['text'].strip()
            current_app.logger.info(f"Transcription completed: {len(transcribed_text)} characters")
            
            return transcribed_text
            
        except Exception as e:
            current_app.logger.error(f"Audio transcription failed: {e}")
            raise Exception(f"Audio transcription failed: {str(e)}")
        
        finally:
            # Clean up temporary file
            if temp_path and os.path.exists(temp_path):
                try:
                    os.unlink(temp_path)
                    current_app.logger.debug(f"Cleaned up temp file: {temp_path}")
                except OSError as e:
                    current_app.logger.warning(f"Failed to clean up temp file {temp_path}: {e}")
    
    def get_model_info(self) -> dict:
        """Get information about the loaded model."""
        return {
            'model_name': self.model_name,
            'model_loaded': self.model is not None,
            'supported_formats': ['.mp3', '.wav', '.m4a', '.mp4', '.mpeg', '.mpga', '.webm']
        }