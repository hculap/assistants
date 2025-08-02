# Home Chat Assistants

A mobile-first web interface for chatting with multiple AI assistants connected to n8n workflows. Designed to run on a Raspberry Pi within a local VPN network.

## Features

- **Multiple Assistants**: Create and manage different AI assistants, each connected to specific n8n workflows
- **Rich Chat Interface**: Text messages, file uploads, and audio recording with transcription
- **Mobile-First Design**: Responsive interface optimized for mobile devices
- **Dark Mode Only**: Clean, modern dark theme interface
- **Local Network**: Runs on your Raspberry Pi accessible via VPN
- **No Authentication**: Single-user system for home use

## Architecture

- **Backend**: Flask + PostgreSQL
- **Frontend**: Tailwind CSS + shadcn/ui + Alpine.js/HTMX
- **Deployment**: Docker Compose
- **Integration**: n8n webhooks for AI assistant workflows

## Quick Start

### Prerequisites

- Docker and Docker Compose
- Raspberry Pi (or any Linux system)
- n8n instance running with configured workflows

### Development Setup

1. Clone the repository:
```bash
git clone <repository-url>
cd Assistant
```

2. Start the development environment:
```bash
docker compose up --build
```

3. Access the application:
- Web Interface: http://raspberry.local:9000
- API: http://raspberry.local:9000/api

### Configuration

1. **Set up environment variables**:
```bash
# Copy the example configuration
cp environment.example .env

# Edit with your actual values
nano .env  # or your preferred editor
```

2. **Key configuration items**:
- **Database password**: Change `POSTGRES_PASSWORD` to a secure password
- **Secret key**: Generate with `python3 -c "import secrets; print(secrets.token_hex(32))"`
- **n8n URL**: Set `N8N_WEBHOOK_BASE` to your n8n instance (e.g., `http://192.168.1.100:5678`)
- **Domain**: Set `APP_DOMAIN` to your Raspberry Pi hostname (e.g., `raspberry.local`)

3. **For production deployment**, also update:
```env
FLASK_ENV=production
SECURE_COOKIES=true
LOG_LEVEL=WARNING
DEBUG=false
```

## Project Structure

```
Assistant/
├── backend/           # Flask API
│   ├── app/          # Application code
│   ├── migrations/   # Database migrations
│   └── tests/        # Backend tests
├── frontend/         # Web interface
│   ├── src/          # Source code
│   └── dist/         # Built assets
├── docker-compose.yml
└── README.md
```

## API Endpoints

- `GET /api/assistants` - List all assistants
- `POST /api/assistants` - Create new assistant
- `GET /api/chats?assistantId=<id>` - Get chat threads for assistant
- `POST /api/messages` - Send message (text/file/audio)
- `GET /api/messages/:chatId` - Get messages for chat

## Development

### Backend (Flask)

```bash
cd backend
pip install -r requirements.txt
flask db upgrade
pytest
ruff check .
```

### Frontend

```bash
cd frontend
npm install
npm run dev
npm run build
```

## Deployment

The application is designed to run on a Raspberry Pi with Docker:

```bash
docker compose -f docker-compose.prod.yml up -d
```

Access via: `http://raspberry.local:9000`

## Contributing

This is a personal home automation project. See `PRD.md` and `TODO.md` for development roadmap.

## License

MIT License - see LICENSE file for details.