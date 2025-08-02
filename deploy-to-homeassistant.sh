#!/bin/bash

# Deploy Home Chat Assistants to Home Assistant
# Usage: ./deploy-to-homeassistant.sh

set -e

# Configuration
REMOTE_HOST="hassio@homeassistant.local"
REMOTE_DIR="/config/docker/home-chat-assistants"
PROJECT_NAME="home-chat-assistants"

echo "🏠 Deploying Home Chat Assistants to Home Assistant..."

# Check if .env exists
if [ ! -f .env ]; then
    echo "❌ Error: .env file not found!"
    echo "Please copy environment.example to .env and configure it first:"
    echo "  cp environment.example .env"
    echo "  nano .env  # Edit configuration"
    exit 1
fi

# Create archive excluding unnecessary files
echo "📦 Creating deployment archive..."
tar -czf assistant-deployment.tar.gz \
    --exclude='.git' \
    --exclude='node_modules' \
    --exclude='backend/__pycache__' \
    --exclude='backend/temp' \
    --exclude='backend/uploads' \
    --exclude='frontend/dist' \
    --exclude='frontend/node_modules' \
    --exclude='*.pyc' \
    --exclude='.env.local' \
    --exclude='*.log' \
    .

echo "🚀 Copying files to Home Assistant..."

# Copy files to Home Assistant
scp assistant-deployment.tar.gz $REMOTE_HOST:/tmp/

# Connect to Home Assistant and deploy
ssh $REMOTE_HOST << 'ENDSSH'
set -e

echo "📁 Setting up directory structure..."
sudo mkdir -p /config/docker/home-chat-assistants
cd /config/docker

# Remove old deployment if exists
if [ -d "home-chat-assistants" ]; then
    cd home-chat-assistants
    if [ -f docker-compose.prod.yml ]; then
        echo "🛑 Stopping existing services..."
        docker compose -f docker-compose.prod.yml down || true
    fi
    cd ..
    sudo rm -rf home-chat-assistants
fi

# Extract new deployment
echo "📂 Extracting deployment files..."
sudo mkdir -p home-chat-assistants
cd home-chat-assistants
sudo tar -xzf /tmp/assistant-deployment.tar.gz
sudo chown -R hassio:hassio .

# Clean up
rm /tmp/assistant-deployment.tar.gz

echo "📥 Pulling latest images..."
docker compose -f docker-compose.prod.yml pull

echo "🔧 Starting services..."
docker compose -f docker-compose.prod.yml up -d

echo "⏳ Waiting for services to start..."
sleep 30

echo "🔍 Checking service status..."
docker compose -f docker-compose.prod.yml ps

echo "✅ Deployment complete!"
echo ""
echo "🌐 Access your application at:"
echo "  Main App: http://homeassistant.local:9000"  
echo "  n8n:      http://homeassistant.local:5678"
echo "  NocoDB:   http://homeassistant.local:8080"
echo ""
echo "📋 To check logs:"
echo "  docker compose -f docker-compose.prod.yml logs -f"
echo ""
echo "🔄 To restart services:"
echo "  docker compose -f docker-compose.prod.yml restart"
ENDSSH

# Clean up local archive
rm assistant-deployment.tar.gz

echo ""
echo "🎉 Deployment completed successfully!"
echo ""
echo "🌐 Your application should be available at:"
echo "  http://homeassistant.local:9000"
echo ""
echo "📚 Next steps:"
echo "1. Configure your n8n workflows at http://homeassistant.local:5678"
echo "2. Set up your database with NocoDB at http://homeassistant.local:8080"
echo "3. Create your first AI assistant via the web interface"
echo ""
echo "🔧 To manage the deployment:"
echo "  ssh hassio@homeassistant.local"
echo "  cd /config/docker/home-chat-assistants"
echo "  docker compose -f docker-compose.prod.yml [up|down|restart|logs]"