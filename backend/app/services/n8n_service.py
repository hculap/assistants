"""
Service for integrating with n8n workflows.
"""

import requests
import threading
import time
import logging
from typing import List, Optional
from flask import current_app
from app import db
from app.models import Assistant, Chat, Message, Attachment

# Set up logger
logger = logging.getLogger(__name__)


class N8nService:
    """Service for handling n8n workflow integration."""
    
    def __init__(self, app=None):
        self.base_url = None
        self.polling_active = {}  # Track active polling threads
        self.app = app
    
    def _get_base_url(self):
        """Get n8n base URL from config."""
        if not self.base_url:
            if self.app:
                self.base_url = self.app.config.get('N8N_WEBHOOK_BASE', 'http://localhost:5678')
            else:
                self.base_url = 'http://n8n:5678'  # Default for Docker environment
        return self.base_url
    
    def _get_webhook_path(self):
        """Get webhook path based on environment."""
        if self.app and self.app.config.get('FLASK_ENV') == 'development':
            return 'webhook-test'
        return 'webhook'
    
    def send_message_async(self, assistant: Assistant, chat: Chat, message: Message, 
                          attachments: List[Attachment]):
        """Send message to n8n workflow asynchronously."""
        # Send synchronously but with timeout
        try:
            self._send_and_poll(assistant, chat, message, attachments)
        except Exception as e:
            logger.error(f"Failed to send message to n8n: {e}")
            # Don't fail the request - message is saved, just n8n failed
    
    def _send_and_poll(self, assistant: Assistant, chat: Chat, message: Message, 
                      attachments: List[Attachment]):
        """Send message to n8n and poll for response."""
        try:
            # Prepare payload
            payload = {
                'chat_id': chat.id,
                'message_id': message.id,
                'assistant_name': assistant.name,
                'content': message.content,
                'attachments': [att.to_dict() for att in attachments] if attachments else [],
                'timestamp': message.created_at.isoformat()
            }
            
            # Use the webhook URL directly from the assistant
            webhook_url = assistant.webhook_url
            
            logger.info(f"Environment: {self.app.config.get('FLASK_ENV', 'unknown')}")
            logger.info(f"Sending message to webhook: {webhook_url}")
            logger.info(f"Payload: {payload}")
            
            response = requests.post(
                webhook_url,
                json=payload,
                headers={'Content-Type': 'application/json'},
                timeout=60  # Increased timeout for complex workflows
            )
            
            if response.status_code == 200:
                response_data = response.json()
                
                # Check for message in response
                if 'message' in response_data:
                    # Save the assistant response
                    self._save_assistant_response(chat.id, response_data['message'])
                    logger.info(f"Assistant response saved: {response_data['message']}")
                elif 'response' in response_data:
                    # Immediate response (legacy format)
                    self._save_assistant_response(chat.id, response_data['response'])
                elif 'execution_id' in response_data:
                    # Start polling for response
                    self._poll_for_response(chat.id, response_data['execution_id'])
                else:
                    # No response data, just log success
                    logger.info(f"Message sent to n8n successfully: {response_data}")
                    # Don't start polling if no response data
            elif response.status_code == 404:
                logger.error(f"Webhook not found: {webhook_url}")
                self._save_error_response(chat.id, "Assistant webhook not found. Please check webhook URL configuration.")
            else:
                logger.error(f"Webhook failed: {response.status_code} - {response.text}")
                self._save_error_response(chat.id, f"Failed to process message (HTTP {response.status_code})")
                
        except requests.exceptions.RequestException as e:
            logger.error(f"Webhook request failed: {e}")
            self._save_error_response(chat.id, "Connection to assistant failed")
        except Exception as e:
            logger.error(f"Webhook integration error: {e}")
            self._save_error_response(chat.id, "Assistant processing error")
    
    def _poll_for_response(self, chat_id: int, execution_id: Optional[str]):
        """Poll n8n for response until received or timeout."""
        poll_count = 0
        max_polls = 90  # 3 minutes with 2-second intervals
        poll_interval = 2  # Default polling interval
        
        polling_key = f"{chat_id}:{execution_id or 'generic'}"
        self.polling_active[polling_key] = True
        
        try:
            while poll_count < max_polls and self.polling_active.get(polling_key, False):
                time.sleep(poll_interval)
                poll_count += 1
                
                # Try to get response from n8n
                if execution_id:
                    # Poll specific execution
                    response = self._check_execution_status(execution_id)
                else:
                    # Poll generic endpoint for this chat
                    response = self._check_chat_response(chat_id)
                
                if response:
                    self._save_assistant_response(chat_id, response)
                    break
            
            if poll_count >= max_polls:
                self._save_error_response(chat_id, "Assistant response timeout")
                
        except Exception as e:
            logger.error(f"Polling error: {e}")
            self._save_error_response(chat_id, "Failed to get assistant response")
        finally:
            # Clean up polling flag
            self.polling_active.pop(polling_key, None)
    
    def _check_execution_status(self, execution_id: str) -> Optional[str]:
        """Check n8n execution status."""
        try:
            status_url = f"{self._get_base_url()}/api/executions/{execution_id}"
            response = requests.get(status_url, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if data.get('finished') and data.get('data', {}).get('resultData'):
                    # Extract response from n8n execution data
                    result_data = data['data']['resultData']
                    if 'runData' in result_data:
                        # Look for response in the workflow output
                        for node_data in result_data['runData'].values():
                            if node_data and len(node_data) > 0:
                                node_output = node_data[0].get('data', {}).get('main', [[]])
                                if node_output and len(node_output[0]) > 0:
                                    return node_output[0][0].get('json', {}).get('response')
            
        except Exception as e:
            logger.error(f"Execution status check failed: {e}")
        
        return None
    
    def _check_chat_response(self, chat_id: int) -> Optional[str]:
        """Check for generic chat response."""
        try:
            # This would be implemented based on your n8n setup
            # For now, return None to indicate no response yet
            return None
        except Exception as e:
            logger.error(f"Chat response check failed: {e}")
            return None
    
    def _save_assistant_response(self, chat_id: int, response_content: str):
        """Save assistant response to database."""
        try:
            if self.app:
                with self.app.app_context():
                    assistant_message = Message(
                        chat_id=chat_id,
                        role='assistant',
                        content=response_content,
                        status='completed'
                    )
                    db.session.add(assistant_message)
                    db.session.commit()
                    
                    logger.info(f"Assistant response saved for chat {chat_id}")
            else:
                logger.error("No app context available for saving assistant response")
                
        except Exception as e:
            logger.error(f"Failed to save assistant response: {e}")
            if self.app:
                with self.app.app_context():
                    db.session.rollback()
    
    def _save_error_response(self, chat_id: int, error_message: str):
        """Save error response to database."""
        try:
            if self.app:
                with self.app.app_context():
                    error_msg = Message(
                        chat_id=chat_id,
                        role='assistant',
                        content=f"Error: {error_message}",
                        status='error'
                    )
                    db.session.add(error_msg)
                    db.session.commit()
                    
                    logger.error(f"Error response saved for chat {chat_id}: {error_message}")
            else:
                logger.error("No app context available for saving error response")
                
        except Exception as e:
            logger.error(f"Failed to save error response: {e}")
            if self.app:
                with self.app.app_context():
                    db.session.rollback()
    
    def stop_polling(self, chat_id: int, execution_id: Optional[str] = None):
        """Stop polling for a specific chat/execution."""
        polling_key = f"{chat_id}:{execution_id or 'generic'}"
        self.polling_active.pop(polling_key, None)