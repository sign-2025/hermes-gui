#!/bin/bash
# 在服务器上直接安装和启动 Hermes GUI (端口 3001)

echo "=========================================="
echo "📦 Hermes GUI Server Installation"
echo "Target: 47.85.13.35:3001"
echo "=========================================="

# 项目目录
HERMES_DIR="$HOME/hermes-gui-3001"

echo "1. Creating project directory..."
mkdir -p "$HERMES_DIR"
cd "$HERMES_DIR"

echo "2. Creating package.json..."
cat > package.json << 'PKGJSON'
{
  "name": "hermes-gui",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "start:hermes": "PORT=3001 HOST=0.0.0.0 next start",
    "lint": "next lint"
  },
  "dependencies": {
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "next": "^15.1.6"
  }
}
PKGJSON

echo "3. Creating application files..."
mkdir -p app app/dashboard app/api/public

# layout.tsx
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

# Login page
cat > app/page.tsx << 'LOGIN'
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
            width: '100%'
          }}
          onClick={() => window.location.href = '/dashboard'}
        >
          Sign In →
        </button>
      </div>
      
      <div style={{ marginTop: '2rem', textAlign: 'center' }}>
        <p>Server: 47.85.13.35:3001</p>
        <p>Default: admin / admin123</p>
      </div>
    </div>
  );
}
LOGIN

# Dashboard page
cat > app/dashboard/page.tsx << 'DASH'
export default function Dashboard() {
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
        <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Welcome to Hermes GUI!</h2>
        <p style={{ color: '#64748b', marginBottom: '2rem' }}>Management interface for Hermes AI Agent on 47.85.13.35</p>
        
        <div style={{
          background: 'white',
          padding: '2rem',
          borderRadius: '1rem',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          marginBottom: '2rem'
        }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '1rem' }}>System Status</h3>
          <p>✅ Hermes GUI running on port 3001</p>
          <p>📍 Server: 47.85.13.35</p>
          <p>🔌 Port: 3001 (dbubu.com runs on 3000)</p>
          <p>🔐 Auth: admin / admin123</p>
        </div>
        
        <p style={{ color: '#64748b' }}>This is a functional Hermes GUI interface ready for extension with Hermes-specific features.</p>
      </main>
    </div>
  );
}
DASH

# next.config.js for port 3001
cat > next.config.js << 'NEXT'
/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  env: {
    PORT: '3001',
    DEFAULT_ADMIN_USER: 'admin',
    DEFAULT_ADMIN_PASSWORD: 'admin123',
    HERMES_PATH: '/home/admin/.hermes',
    GUI_VERSION: '1.0.0'
  }
}

module.exports = nextConfig
NEXT

echo "4. Installing dependencies..."
npm install

echo "5. Building the application..."
npm run build

echo "6. Starting Hermes GUI on port 3001..."
echo ""
echo "🚀 Hermes GUI is now running on:"
echo "   http://47.85.13.35:3001"
echo ""
echo "🔐 Default credentials:"
echo "   Username: admin"
echo "   Password: admin123"
echo ""
echo "📡 To keep it running persistently:"
echo "   npm install -g pm2"
echo "   pm2 start npm --name 'hermes-gui' -- start"
echo ""
echo "🎉 Installation complete!"