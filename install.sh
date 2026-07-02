#!/bin/bash
set -e

echo "=========================================="
echo "Hermes GUI - Installation Script"
echo "=========================================="

echo "1. Installing dependencies..."
npm install

if [ $? -eq 0 ]; then
    echo "✓ Dependencies installed"
else
    echo "✗ Failed to install dependencies"
    exit 1
fi

echo ""
echo "2. Creating environment configuration..."
cat > .env.local << EOF
JWT_SECRET=$(openssl rand -hex 32)
DEFAULT_ADMIN_USER=admin
DEFAULT_ADMIN_PASSWORD=admin123
HERMES_PATH=/home/admin/.hermes
NODE_ENV=development
EOF

echo "✓ Environment configuration created"
echo "   Default credentials: admin / admin123"

echo ""
echo "3. Building the application..."
npm run build

if [ $? -eq 0 ]; then
    echo "✓ Build completed"
else
    echo "✗ Build failed"
    exit 1
fi

echo ""
echo "=========================================="
echo "Installation complete!"
echo "=========================================="
echo ""
echo "To start the development server:"
echo "  npm run dev"
echo ""
echo "To start the production server:"
echo "  npm start"
echo ""
echo "Access the GUI at: http://localhost:3000"
echo "Username: admin"
echo "Password: admin123"
echo ""
echo "To deploy to your server (47.85.13.35):"
echo "  1. Run: bash deploy-to-server.sh"
echo "  2. Or manually copy files and run npm install/build"
echo "=========================================="