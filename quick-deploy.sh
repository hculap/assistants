#!/bin/bash

# Quick Deploy - Build, Push, and Deploy to Home Assistant
# Usage: ./quick-deploy.sh [registry] [tag]

set -e

REGISTRY=${1:-"ghcr.io/yourusername"}
TAG=${2:-"latest"}

echo "🚀 Quick Deploy to Home Assistant"
echo "Registry: ${REGISTRY}"
echo "Tag: ${TAG}"
echo ""

# Step 1: Build and push images
echo "📦 Step 1: Building and pushing images..."
./build-and-push.sh ${REGISTRY} ${TAG}

echo ""
echo "✅ Images built and pushed successfully!"
echo ""

# Step 2: Update .env with image names
echo "📝 Step 2: Updating .env file..."
if [ ! -f .env ]; then
    cp environment.production .env
    echo "⚠️  Created .env from template - PLEASE UPDATE THE PASSWORDS!"
else
    echo "✅ Using existing .env file"
fi

# Update image names in .env
sed -i.bak "s|API_IMAGE=.*|API_IMAGE=${REGISTRY}/home-chat-assistants-api:${TAG}|" .env
sed -i.bak "s|WEB_IMAGE=.*|WEB_IMAGE=${REGISTRY}/home-chat-assistants-web:${TAG}|" .env
rm .env.bak 2>/dev/null || true

echo "✅ Updated image references in .env"

# Step 3: Deploy to Home Assistant
echo ""
echo "🏠 Step 3: Deploying to Home Assistant..."
./deploy-to-homeassistant.sh

echo ""
echo "🎉 Complete! Your application should be running at:"
echo "   http://homeassistant.local:9000"