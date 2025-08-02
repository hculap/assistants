#!/bin/bash

# Build and Push Home Chat Assistants Docker Images
# Usage: ./build-and-push.sh [registry] [tag]

set -e

# Configuration
REGISTRY=${1:-"ghcr.io/yourusername"}  # Default to GitHub Container Registry
TAG=${2:-"latest"}
IMAGE_PREFIX="home-chat-assistants"

# Image names
API_IMAGE="${REGISTRY}/${IMAGE_PREFIX}-api:${TAG}"
WEB_IMAGE="${REGISTRY}/${IMAGE_PREFIX}-web:${TAG}"

echo "🐳 Building and pushing Home Chat Assistants images..."
echo "Registry: ${REGISTRY}"
echo "Tag: ${TAG}"
echo ""

# Build API image
echo "🔧 Building API image..."
docker build -t ${API_IMAGE} ./backend
echo "✅ API image built: ${API_IMAGE}"

# Build Web image  
echo "🔧 Building Web image..."
docker build -t ${WEB_IMAGE} ./frontend
echo "✅ Web image built: ${WEB_IMAGE}"

# Push images
echo ""
echo "📤 Pushing images to registry..."

echo "Pushing API image..."
docker push ${API_IMAGE}
echo "✅ API image pushed"

echo "Pushing Web image..."
docker push ${WEB_IMAGE}
echo "✅ Web image pushed"

echo ""
echo "🎉 All images built and pushed successfully!"
echo ""
echo "📋 Images available:"
echo "  API: ${API_IMAGE}"
echo "  Web: ${WEB_IMAGE}"
echo ""
echo "🔧 Next steps:"
echo "1. Update your .env file with these image names:"
echo "   API_IMAGE=${API_IMAGE}"
echo "   WEB_IMAGE=${WEB_IMAGE}"
echo ""
echo "2. Deploy to Home Assistant:"
echo "   ./deploy-to-homeassistant.sh"