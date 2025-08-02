# Docker Registry Setup Guide

## Choose Your Registry Option

### Option 1: GitHub Container Registry (Recommended - Free)

1. **Setup GitHub Container Registry:**
```bash
# Login to GitHub Container Registry
echo $GITHUB_TOKEN | docker login ghcr.io -u yourusername --password-stdin

# Or login interactively
docker login ghcr.io
```

2. **Update your image names in .env:**
```env
API_IMAGE=ghcr.io/yourusername/home-chat-assistants-api:latest
WEB_IMAGE=ghcr.io/yourusername/home-chat-assistants-web:latest
```

3. **Build and push:**
```bash
./build-and-push.sh ghcr.io/yourusername latest
```

### Option 2: Docker Hub

1. **Login to Docker Hub:**
```bash
docker login
```

2. **Update your image names in .env:**
```env
API_IMAGE=yourusername/home-chat-assistants-api:latest
WEB_IMAGE=yourusername/home-chat-assistants-web:latest
```

3. **Build and push:**
```bash
./build-and-push.sh yourusername latest
```

### Option 3: Private Registry

1. **Setup your private registry and login:**
```bash
docker login your-registry.com
```

2. **Update your image names in .env:**
```env
API_IMAGE=your-registry.com/home-chat-assistants-api:latest
WEB_IMAGE=your-registry.com/home-chat-assistants-web:latest
```

3. **Build and push:**
```bash
./build-and-push.sh your-registry.com latest
```

## GitHub Actions CI/CD (Optional)

Create `.github/workflows/build-and-push.yml` for automatic builds:

```yaml
name: Build and Push Docker Images

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v3
    
    - name: Login to GitHub Container Registry
      uses: docker/login-action@v2
      with:
        registry: ghcr.io
        username: ${{ github.actor }}
        password: ${{ secrets.GITHUB_TOKEN }}
    
    - name: Build and push images
      run: |
        ./build-and-push.sh ghcr.io/${{ github.repository_owner }} ${{ github.sha }}
        ./build-and-push.sh ghcr.io/${{ github.repository_owner }} latest
```