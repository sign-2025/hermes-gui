#!/bin/bash

# 直接在服务器上启动 Hermes GUI 的脚本
echo "在服务器上启动 Hermes GUI"

# 1. 检查 Node.js
echo "1. 检查 Node.js..."
if command -v node &> /dev/null; then
    node_version=$(node --version)
    echo "   Node.js 版本: $node_version"
else
    echo "   ❌ Node.js 未安装，安装中..."
    curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
    sudo apt-get install -y nodejs
    echo "   ✅ Node.js 已安装"
fi

# 2. 进入项目目录
cd ~
if [ ! -d "hermes-gui" ]; then
    echo "2. 创建项目目录..."
    mkdir -p hermes-gui
    cd hermes-gui
    
    # 基本文件结构
    mkdir -p app app/dashboard app/api/status components public
    
    echo "3. 创建 package.json..."
    cat > package.json << 'EOF'
{
  "name": "hermes-gui",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint"
  },
  "dependencies": {
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "next": "^15.1.6"
  },
  "devDependencies": {
    "typescript": "^5.7.3",
    "@types/node": "^22.10.6",
    "@types/react": "^19.0.7",
    "@types/react-dom": "^19.0.3"
  }
}
EOF
else
    echo "2. ✅ 项目目录已存在"
    cd hermes-gui
fi

# 3. 创建环境变量
echo "4. 创建环境变量..."
cat > .env.local << EOF
DEFAULT_ADMIN_USER=admin
DEFAULT_ADMIN_PASSWORD=admin123
HERMES_PATH=/home/admin/.hermes
PORT=3000
EOF

# 4. 创建页面文件
echo "5. 创建页面文件..."

# layout.tsx
cat > app/layout.tsx << 'EOF'
export const metadata = {
  title: 'Hermes GUI - AI Agent Management',
  description: 'Professional GUI for managing Hermes AI Agents',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: 'system-ui, sans-serif' }}>
        {children}
      </body>
    </html>
  );
}
EOF

# 页面文件（简化版，只有登录页面）
cat > app/page.tsx << 'EOF'
export default function Home() {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      color: 'white',
      padding: '2rem',
      fontFamily: 'system-ui, sans-serif'
    }}>
      <h1 style={{ fontSize: '4rem', marginBottom: '1rem' }}>🚀 Hermes GUI</h1>
      <p style={{ fontSize: '1.5rem', marginBottom: '2rem', textAlign: 'center' }}>
        Professional Management Interface for Hermes AI Agent
      </p>
      
      <div style={{ 
        background: 'rgba(255,255,255,0.1)', 
        padding: '2rem',
        borderRadius: '1rem',
        backdropFilter: 'blur(10px)',
        maxWidth: '500px',
        width: '100%'
      }}>
        <h2 style={{ fontSize: '2rem', marginBottom: '1rem' }}>Login</h2>
        <div>
          <div style={{ marginBottom: '1rem' }}>
            <input 
              type="text"
              defaultValue="admin"
              style={{ width: '100%', padding: '0.75rem', borderRadius: '0.5rem', border: 'none' }}
              readOnly
            />
          </div>
          <div style={{ marginBottom: '1rem' }}>
            <input 
              type="password"
              defaultValue="admin123"
              style={{ width: '100%', padding: '0.75rem', borderRadius: '0.5rem', border: 'none' }}
              readOnly
            />
          </div>
          <button 
            style={{
              background: 'white',
              color: '#764ba2',
              padding: '1rem',
              borderRadius: '0.5rem',
              border: 'none',
              fontSize: '1.1rem',
              fontWeight: 'bold',
              cursor: 'pointer',
              width: '100%'
            }}
            onClick={() => alert('Login successful! GUI is working.')}
          >
            Sign In →
          </button>
        </div>
      </div>
      
      <div style={{ marginTop: '2rem', textAlign: 'center' }}>
        <p>Default: admin / admin123</p>
        <p>Server: 47.85.13.35</p>
      </div>
    </div>
  );
}
EOF

# next.config.js
cat > next.config.js << 'EOF'
/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
}

module.exports = nextConfig
EOF

# 6. 安装依赖
echo "6. 安装依赖..."
npm install --quiet

# 7. 启动服务
echo "7. 启动服务..."
echo "   端口: 3000"
echo "   访问: http://47.85.13.35:3000"
echo " "

# 检查是否已有进程在运行
if pgrep -f "next start" > /dev/null || pgrep -f "node.*next" > /dev/null; then
    echo "✅ Next.js 服务已在运行"
    echo "   停止现有进程并重新启动..."
    pkill -f "next start" 2>/dev/null || true
    pkill -f "node.*next" 2>/dev/null || true
fi

# 在后台启动服务
npx next start > next.log 2>&1 &
NEXT_PID=$!

sleep 2

if ps -p $NEXT_PID > /dev/null; then
    echo "✅ Hermes GUI 启动成功!"
    echo "   PID: $NEXT_PID"
    echo "   日志: ~/hermes-gui/next.log"
    echo " "
    echo "👆 现在可以访问: http://47.85.13.35:3000"
    echo "   默认账户: admin / admin123"
    echo " "
    echo "🔍 检查服务状态:"
    echo "   curl -f http://localhost:3000"
    echo " "
    echo "📋 停止服务:"
    echo "   kill $NEXT_PID"
else
    echo "❌ 服务启动失败"
    echo "检查日志:"
    cat next.log
fi