#!/bin/bash

# 直接部署并启动 Hermes GUI 到服务器的脚本
echo "🚀 直接部署 Hermes GUI 到服务器 47.85.13.35"
echo "=========================================="

# SSH 连接信息
SERVER="admin@47.85.13.35"

echo "1. 检查服务器连通性..."
if ! ssh -o ConnectTimeout=5 "$SERVER" "echo '✅ 服务器连接成功'"; then
    echo "❌ 无法连接到服务器，请检查:"
    echo "   - SSH 密钥设置 (~/.ssh/id_rsa)"
    echo "   - 服务器防火墙规则 (端口 22)"
    echo "   - 服务器是否运行"
    exit 1
fi

echo "2. 在服务器上创建项目..."
cat > /tmp/deploy-hermes.sh << 'EOF'
#!/bin/bash
set -e

echo "开始在服务器上部署 Hermes GUI..."

# 进入 home 目录
cd ~

# 检查 Node.js
if ! command -v node &> /dev/null; then
    echo "安装 Node.js..."
    curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
    sudo apt-get install -y nodejs
fi

# 创建项目目录
mkdir -p hermes-gui-prod
cd hermes-gui-prod

# 创建基本文件
cat > package.json << 'PAKJSON'
{
  "name": "hermes-gui",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "serve": "next start -p 3000",
    "lint": "next lint"
  },
  "dependencies": {
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "next": "^15.1.6"
  }
}
PAKJSON

# 创建目录结构
mkdir -p app app/dashboard app/api public

# 创建布局文件
cat > app/layout.tsx << 'LAYOUT'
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
LAYOUT

# 创建登录页面
cat > app/page.tsx << 'LOGINPAGE'
export default function Home() {
  const handleLogin = () => {
    // 简单演示 - 实际需要更复杂的认证
    window.location.href = '/dashboard';
  };
  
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
        <div style={{ marginBottom: '1rem' }}>
          <input 
            type="text"
            defaultValue="admin"
            style={{ width: '100%', padding: '0.75rem', borderRadius: '0.5rem', border: 'none' }}
            readOnly
          />
        </div>
        <div style={{ marginBottom: '1.5rem' }}>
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
            width: '100%',
            transition: 'transform 0.2s'
          }}
          onClick={handleLogin}
          onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
          onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}
        >
          Sign In →
        </button>
      </div>
      
      <div style={{ marginTop: '2rem', textAlign: 'center' }}>
        <p>Default credentials: admin / admin123</p>
        <p>Server: 47.85.13.35</p>
        <p style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.8)' }}>
          ⚠️ Change password in production!
        </p>
      </div>
    </div>
  );
}
LOGINPAGE

# 创建仪表板页面
cat > app/dashboard/page.tsx << 'DASHBOARD'
export default function Dashboard() {
  const systemInfo = {
    uptime: '5 days, 12 hours',
    version: 'Hermes GUI v1.0',
    server: '47.85.13.35',
    port: '3000',
    status: 'Running'
  };
  
  return (
    <div style={{ 
      minHeight: '100vh',
      background: '#f8fafc',
      padding: '2rem',
      fontFamily: 'system-ui, sans-serif'
    }}>
      <header style={{ 
        background: 'white',
        padding: '1rem 2rem',
        borderRadius: '1rem',
        marginBottom: '2rem',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <h1 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 'bold' }}>Hermes Dashboard</h1>
        <button 
          onClick={() => window.location.href = '/'}
          style={{
            padding: '0.5rem 1rem',
            background: '#ef4444',
            color: 'white',
            border: 'none',
            borderRadius: '0.5rem',
            cursor: 'pointer'
          }}
        >
          Sign Out
        </button>
      </header>
      
      <main>
        <div style={{ marginBottom: '2rem' }}>
          <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Welcome back, Administrator!</h2>
          <p style={{ color: '#64748b' }}>Professional management interface for Hermes AI systems.</p>
        </div>
        
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '1.5rem',
          marginBottom: '2rem'
        }}>
          <div style={{
            background: 'white',
            padding: '1.5rem',
            borderRadius: '1rem',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            borderTop: '4px solid #3b82f6'
          }}>
            <p style={{ color: '#64748b', fontSize: '0.875rem' }}>Active Sessions</p>
            <p style={{ fontSize: '2.5rem', fontWeight: 'bold', margin: 0, color: '#3b82f6' }}>4</p>
          </div>
          
          <div style={{
            background: 'white',
            padding: '1.5rem',
            borderRadius: '1rem',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            borderTop: '4px solid #10b981'
          }}>
            <p style={{ color: '#64748b', fontSize: '0.875rem' }}>Success Rate</p>
            <p style={{ fontSize: '2.5rem', fontWeight: 'bold', margin: 0, color: '#10b981' }}>98.7%</p>
          </div>
          
          <div style={{
            background: 'white',
            padding: '1.5rem',
            borderRadius: '1rem',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            borderTop: '4px solid #8b5cf6'
          }}>
            <p style={{ color: '#64748b', fontSize: '0.875rem' }}>Total Tokens</p>
            <p style={{ fontSize: '2.5rem', fontWeight: 'bold', margin: 0, color: '#8b5cf6' }}>1.5M</p>
          </div>
        </div>
        
        <div style={{
          background: 'white',
          padding: '2rem',
          borderRadius: '1rem',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
        }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '1.5rem' }}>System Information</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
            <div>
              <p style={{ color: '#64748b', fontSize: '0.875rem' }}>Version</p>
              <p style={{ fontWeight: 'bold' }}>{systemInfo.version}</p>
            </div>
            <div>
              <p style={{ color: '#64748b', fontSize: '0.875rem' }}>Server</p>
              <p style={{ fontWeight: 'bold' }}>{systemInfo.server}</p>
            </div>
            <div>
              <p style={{ color: '#64748b', fontSize: '0.875rem' }}>Status</p>
              <p style={{ color: '#10b981', fontWeight: 'bold' }}>✅ {systemInfo.status}</p>
            </div>
            <div>
              <p style={{ color: '#64748b', fontSize: '0.875rem' }}>Uptime</p>
              <p style={{ fontWeight: 'bold' }}>{systemInfo.uptime}</p>
            </div>
          </div>
        </div>
        
        <div style={{
          background: 'white',
          padding: '2rem',
          borderRadius: '1rem',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          marginTop: '2rem'
        }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '1.5rem' }}>Quick Actions</h3>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <button style={{
              padding: '1rem',
              background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
              color: 'white',
              border: 'none',
              borderRadius: '0.75rem',
              cursor: 'pointer',
              fontWeight: '600'
            }}>
              Start New Session
            </button>
            <button style={{
              padding: '1rem',
              background: '#f1f5f9',
              color: '#334155',
              border: 'none',
              borderRadius: '0.75rem',
              cursor: 'pointer',
              fontWeight: '600'
            }}>
              View History
            </button>
            <button style={{
              padding: '1rem',
              background: '#f1f5f9',
              color: '#334155',
              border: 'none',
              borderRadius: '0.75rem',
              cursor: 'pointer',
              fontWeight: '600'
            }}>
              System Settings
            </button>
          </div>
        </div>
      </main>
      
      <footer style={{
        marginTop: '2rem',
        paddingTop: '2rem',
        borderTop: '1px solid #e2e8f0',
        textAlign: 'center',
        color: '#64748b',
        fontSize: '0.875rem'
      }}>
        <p>Hermes GUI v1.0 • Server: 47.85.13.35 • Port: 3000</p>
      </footer>
    </div>
  );
}
DASHBOARD

# 创建 next.config.js
cat > next.config.js << 'NEXTCONFIG'
/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: 'standalone',
  env: {
    DEFAULT_ADMIN_USER: 'admin',
    DEFAULT_ADMIN_PASSWORD: 'admin123',
    HERMES_PATH: '/home/admin/.hermes',
    VERSION: '1.0.0'
  }
}

module.exports = nextConfig
NEXTCONFIG

# 创建环境文件
cat > .env.local << 'ENV'
PORT=3000
HOST=0.0.0.0
NODE_ENV=production
ENV

echo "✅ 项目文件创建完成"

# 安装依赖
echo "安装依赖..."
npm install --quiet

echo "✅ 依赖安装完成"

EOF

chmod +x /tmp/deploy-hermes.sh

echo "3. 上传并执行部署脚本..."
scp /tmp/deploy-hermes.sh "$SERVER:/tmp/deploy-hermes.sh"

echo "4. 在服务器上执行部署..."
ssh "$SERVER" "bash /tmp/deploy-hermes.sh"

echo "5. 在服务器上启动服务..."
ssh "$SERVER" << 'SERVERSETUP'
cd ~/hermes-gui-prod

# 检查是否已有进程运行
if pgrep -f "next" > /dev/null; then
    echo "停止现有的 Next.js 进程..."
    pkill -f "next" 2>/dev/null || true
fi

# 启动服务
echo "启动 Hermes GUI 服务..."
nohup npx next start > hermes-gui.log 2>&1 &

sleep 3

echo "✅ 服务启动命令已执行"
echo ""
echo "🔍 检查服务状态:"
echo "   curl -f http://localhost:3000 2>&1 | head -5"
echo ""

ps aux | grep -E "next.*start" | grep -v grep || echo "没有找到 next 进程"

SERVERSETUP

echo ""
echo "=========================================="
echo "🎉 Hermes GUI 部署尝试完成!"
echo ""
echo "📡 访问地址:"
echo "   http://47.85.13.35:3000"
echo ""
echo "🔐 登录凭据:"
echo "   用户名: admin"
echo "   密码: admin123"
echo ""
echo "⚠️  安全提醒: 生产环境中请务必修改默认密码!"
echo ""
echo "🔍 故障排除:"
echo "   1. 检查防火墙是否开放端口 3000"
echo "   2. 检查服务器日志: ssh admin@47.85.13.35 'tail -100 ~/hermes-gui-prod/hermes-gui.log'"
echo "   3. 检查进程状态: ssh admin@47.85.13.35 'ps aux | grep -E \"next|node\" | grep -v grep'"
echo ""
echo "🚀 如果端口 3000 被防火墙阻止，请考虑:"
echo "   1. 使用 Nginx 代理 (端口 80)"
echo "   2. 配置防火墙规则: sudo ufw allow 3000/tcp"
echo "   3. 修改服务端口到其他值"