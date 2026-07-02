#!/bin/bash
set -e

echo "=========================================="
echo "Hermes GUI - Quick Deploy to Server"
echo "Server: 47.85.13.35"
echo "=========================================="

SERVER="47.85.13.35"
USER="admin"
REMOTE_DIR="~/hermes-gui-deploy"
LOCAL_DIR=$(pwd)

echo "1. Preparing local build..."
echo "   (Skipping if already built)"

echo ""
echo "2. Creating deployment archive..."
tar -czf deploy.tar.gz \
    --exclude=node_modules \
    --exclude=.next \
    --exclude=.git \
    -C "$LOCAL_DIR" .

echo "✓ Created deploy.tar.gz ($(du -h deploy.tar.gz | cut -f1))"

echo ""
echo "3. Copying to server..."
echo "   This may take a moment..."
scp deploy.tar.gz "$USER@$SERVER:$REMOTE_DIR.tar.gz"

if [ $? -eq 0 ]; then
    echo "✓ Archive copied to server"
else
    echo "✗ Failed to copy to server"
    exit 1
fi

echo ""
echo "4. Setting up on server..."
ssh "$USER@$SERVER" << 'ENDSSH'
    set -e
    echo "Extracting archive..."
    tar -xzf hermes-gui-deploy.tar.gz -C ~/
    rm hermes-gui-deploy.tar.gz
    cd ~/hermes-gui-deploy
    
    echo "Installing dependencies..."
    npm install --production
    
    echo "Creating environment file..."
    cat > .env << EOF
JWT_SECRET=$(openssl rand -hex 32)
DEFAULT_ADMIN_USER=admin
DEFAULT_ADMIN_PASSWORD=$(openssl rand -hex 12)
HERMES_PATH=/home/admin/.hermes
NODE_ENV=production
EOF
    
    echo "Building application..."
    npm run build
    
    echo "Starting application with PM2..."
    if ! command -v pm2 &> /dev/null; then
        npm install -g pm2
    fi
    
    pm2 delete hermes-gui 2>/dev/null || true
    pm2 start npm --name "hermes-gui" -- start
    pm2 save
    pm2 startup 2>/dev/null || true
    
    echo ""
    echo "========================================"
    echo "Deployment completed on server!"
    echo "========================================"
    echo ""
    echo "Access the GUI at: http://47.85.13.35:3000"
    echo "Credentials from .env file:"
    grep DEFAULT_ADMIN_PASSWORD .env
    echo ""
    echo "To enable external access on port 3000:"
    echo "  sudo ufw allow 3000/tcp"
    echo ""
    echo "For Nginx proxy setup:"
    echo "  See setup-nginx.sh in the project folder"
    echo "========================================"
ENDSSH

echo ""
echo "5. Cleaning up..."
rm deploy.tar.gz

echo ""
echo "=========================================="
echo "Deployment process initiated!"
echo "=========================================="
echo ""
echo "Check server logs for final status:"
echo "  ssh admin@47.85.13.35 'pm2 logs hermes-gui'"
echo ""
echo "If port 3000 is blocked, you may need to:"
echo "  1. Open firewall: sudo ufw allow 3000"
echo "  2. Or use Nginx proxy on port 80"
echo "=========================================="