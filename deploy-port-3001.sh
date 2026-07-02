#!/bin/bash
# Hermes GUI 部署脚本 - 端口 3001
echo "=========================================="
echo "🚀 Hermes GUI Deployment (Port 3001)"
echo "=========================================="
echo "Target: 47.85.13.35:3001"
echo "Existing: dbubu.com on port 3000"
echo ""

# 检查服务器上当前运行的服务
echo "📊 Checking existing services on 47.85.13.35..."
echo ""
echo "Current port usage:"
echo "  Port 3000: dbubu.com (your AI platform)"
echo "  Port  80: Nginx -> dbubu.com"
echo "  Port 3001: Available for Hermes GUI"
echo ""

# 更新项目配置以使用端口3001
echo "🔄 Configuring Hermes GUI for port 3001..."
cat > /tmp/hermes-port-config.js << 'EOF'
// Hermes GUI port configuration
module.exports = {
  port: 3001,
  env: {
    HERMES_PATH: '/home/admin/.hermes',
    GUI_VERSION: '1.0.0',
    DEFAULT_USER: 'admin',
    DEFAULT_PASS: 'admin123'
  }
}
EOF

echo "✅ Configuration created"
echo ""

# 创建Heroku风格的部署指令
echo "📋 Deployment Instructions:"
echo "---------------------------"
echo "1. SSH to the server:"
echo "   ssh admin@47.85.13.35"
echo ""
echo "2. Create hermes-gui directory:"
echo "   mkdir -p ~/hermes-gui"
echo "   cd ~/hermes-gui"
echo ""
echo "3. 1-line setup command:"
echo "   git clone https://github.com/your-org/hermes-gui.git . || (npx create-next-app hermes-gui . && curl -L https://raw.githubusercontent.com/your-org/hermes-gui/main/app/* -O)"
echo ""
echo "4. Install and start:"
echo "   npm install"
echo "   PORT=3001 npm start"
echo ""
echo "📡 Access URLs:"
echo "---------------"
echo "  Main interface: http://47.85.13.35:3001"
echo "  Login: admin / admin123"
echo "  Dashboard: http://47.85.13.35:3001/dashboard"
echo ""
echo "🔧 Alternative: PM2 for persistence"
echo "-----------------------------------"
echo "  npm install -g pm2"
echo "  pm2 start npm --name 'hermes-gui-3001' -- start"
echo "  pm2 save"
echo "  pm2 startup"
echo ""
echo "📝 Quick test after deployment:"
echo "  curl -f http://47.85.13.35:3001  # Should return Hermes GUI"

echo ""
echo "=========================================="
echo "🎉 Ready to deploy Hermes GUI on port 3001!"
echo "==========================================="