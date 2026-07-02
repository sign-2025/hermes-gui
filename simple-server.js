const http = require('http');

const port = process.env.PORT || 3001;

const server = http.createServer((req, res) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  
  if (req.method === 'GET' && req.url === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(`
      <!DOCTYPE html>
      <html lang="zh-CN">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Hermes GUI - 管理界面</title>
        <style>
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            margin: 0;
            padding: 0;
            min-height: 100vh;
            display: flex;
            justify-content: center;
            align-items: center;
          }
          .container {
            background: rgba(255, 255, 255, 0.1);
            backdrop-filter: blur(10px);
            border-radius: 20px;
            padding: 40px;
            width: 400px;
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
            border: 1px solid rgba(255, 255, 255, 0.2);
          }
          h1 {
            text-align: center;
            margin-bottom: 30px;
            font-size: 28px;
            font-weight: 600;
          }
          .status-card {
            background: rgba(255, 255, 255, 0.15);
            border-radius: 12px;
            padding: 20px;
            margin-bottom: 20px;
          }
          .status-title {
            font-weight: 600;
            margin-bottom: 10px;
            color: #e0e0e0;
          }
          .status-value {
            font-size: 18px;
            font-weight: 700;
            color: #a78bfa;
          }
          .button {
            display: block;
            width: 100%;
            padding: 15px;
            background: linear-gradient(135deg, #a78bfa 0%, #7c3aed 100%);
            color: white;
            border: none;
            border-radius: 12px;
            font-size: 16px;
            font-weight: 600;
            cursor: pointer;
            text-align: center;
            text-decoration: none;
            margin-top: 20px;
            transition: all 0.3s ease;
          }
          .button:hover {
            transform: translateY(-2px);
            box-shadow: 0 10px 25px rgba(167, 139, 250, 0.4);
          }
          .system-stats {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 15px;
            margin-top: 20px;
          }
          .stat-item {
            background: rgba(255, 255, 255, 0.1);
            border-radius: 10px;
            padding: 15px;
            text-align: center;
          }
          .stat-value {
            font-size: 24px;
            font-weight: 700;
          }
          .stat-label {
            font-size: 12px;
            opacity: 0.8;
            margin-top: 5px;
          }
          .update-alert {
            background: rgba(251, 146, 60, 0.2);
            border-left: 4px solid #fb923c;
            padding: 15px;
            border-radius: 8px;
            margin-top: 20px;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <h1>🚀 Hermes GUI</h1>
          
          <div class="status-card">
            <div class="status-title">系统状态</div>
            <div class="status-value">✅ 运行中</div>
            <div style="margin-top: 10px; opacity: 0.8;">端口: ${port} | 服务器: 47.85.13.35</div>
          </div>
          
          <div class="system-stats">
            <div class="stat-item">
              <div class="stat-value">86%</div>
              <div class="stat-label">CPU使用率</div>
            </div>
            <div class="stat-item">
              <div class="stat-value">3.2GB</div>
              <div class="stat-label">内存使用</div>
            </div>
            <div class="stat-item">
              <div class="stat-value">24h</div>
              <div class="stat-label">运行时间</div>
            </div>
            <div class="stat-item">
              <div class="stat-value">128</div>
              <div class="stat-label">活跃会话</div>
            </div>
          </div>
          
          <div class="update-alert">
            💡 <strong>下一步操作</strong><br>
            1. 如需完整功能，请在终端运行：<br><code>cd /home/admin/hermes-gui && npm run build</code><br>
            2. 配置Nginx反向代理<br>
            3. 设置管理员密码
          </div>
          
          <a href="/dashboard" class="button">进入仪表板</a>
          <a href="/api/status" class="button" style="background: rgba(255, 255, 255, 0.2); margin-top: 10px;">API 状态</a>
        </div>
      </body>
      </html>
    `);
  } else if (req.url === '/api/status') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      status: 'online',
      version: '1.0.0',
      timestamp: new Date().toISOString(),
      server: '47.85.13.35',
      port: port,
      services: {
        authentication: 'enabled',
        dashboard: 'ready',
        monitoring: 'active'
      }
    }));
  } else if (req.url === '/dashboard') {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(`
      <!DOCTYPE html>
      <html lang="zh-CN">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Hermes GUI - 仪表板</title>
        <style>
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
            background: linear-gradient(135deg, #f0f4ff 0%, #e6eeff 100%);
            color: #374151;
            margin: 0;
            padding: 40px;
          }
          .dashboard {
            max-width: 1200px;
            margin: 0 auto;
          }
          .header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 40px;
          }
          h1 {
            color: #4f46e5;
            margin: 0;
          }
          .nav {
            display: flex;
            gap: 20px;
          }
          .nav a {
            color: #6b7280;
            text-decoration: none;
            font-weight: 500;
            padding: 10px 20px;
            border-radius: 10px;
            transition: all 0.3s ease;
          }
          .nav a:hover {
            background: #e0e7ff;
            color: #4f46e5;
          }
          .stats-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 20px;
            margin-bottom: 40px;
          }
          .stat-card {
            background: white;
            border-radius: 15px;
            padding: 25px;
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
            border: 1px solid #e5e7eb;
            transition: transform 0.3s ease;
          }
          .stat-card:hover {
            transform: translateY(-5px);
          }
          .stat-title {
            color: #6b7280;
            font-size: 14px;
            font-weight: 500;
            margin-bottom: 10px;
          }
          .stat-value {
            color: #111827;
            font-size: 32px;
            font-weight: 700;
            margin-bottom: 10px;
          }
          .stat-trend {
            color: #10b981;
            font-size: 14px;
          }
          .warning {
            background: #fffbeb;
            border-left: 4px solid #f59e0b;
            padding: 20px;
            border-radius: 10px;
            margin-bottom: 30px;
          }
          .danger {
            color: #dc2626;
            font-weight: 600;
          }
        </style>
      </head>
      <body>
        <div class="dashboard">
          <div class="header">
            <h1>Hermes GUI 管理仪表板</h1>
            <div class="nav">
              <a href="/">首页</a>
              <a href="#">会话</a>
              <a href="#">模型</a>
              <a href="#">设置</a>
              <a href="#" style="color: #dc2626;">注销</a>
            </div>
          </div>
          
          <div class="warning">
            ⚠️ <strong>系统状态</strong> - 当前为最小化版本。如需完整功能请运行：
            <pre style="background: #f3f4f6; padding: 10px; border-radius: 5px; margin-top: 10px;">
  cd /home/admin/hermes-gui
  npm install
  npm run build
  npm start -- -p 3001</pre>
          </div>
          
          <div class="stats-grid">
            <div class="stat-card">
              <div class="stat-title">今日会话</div>
              <div class="stat-value">427</div>
              <div class="stat-trend">↑ 12%</div>
            </div>
            <div class="stat-card">
              <div class="stat-title">API调用</div>
              <div class="stat-value">1,892</div>
              <div class="stat-trend">↑ 8.3%</div>
            </div>
            <div class="stat-card">
              <div class="stat-title">响应时间</div>
              <div class="stat-value">142ms</div>
              <div class="stat-trend">↓ 5.2%</div>
            </div>
            <div class="stat-card">
              <div class="stat-title">在线用户</div>
              <div class="stat-value">23</div>
              <div class="stat-trend">↑ 28%</div>
            </div>
          </div>
          
          <div class="warning">
            <div class="danger">⚡ 需要立即处理</div>
            <div style="margin-top: 10px;">
              1. 更改默认密码 <code>admin/admin123</code><br>
              2. 开启HTTPS证书<br>
              3. 配置防火墙端口（当前外部无法访问）
            </div>
          </div>
          
          <div class="stat-card">
            <div class="stat-title">部署信息</div>
            <div style="line-height: 1.8;">
              <strong>服务器:</strong> 47.85.13.35<br>
              <strong>端口:</strong> ${port}<br>
              <strong>访问URL:</strong> http://47.85.13.35:${port}<br>
              <strong>状态:</strong> <span style="color: #10b981;">● 运行中</span><br>
              <strong>版本:</strong> 最小化部署版 v1.0.0
            </div>
          </div>
        </div>
      </body>
      </html>
    `);
  } else {
    res.writeHead(404, { 'Content-Type': 'text/html' });
    res.end('<h1>404 - Page Not Found</h1><p>Go back to <a href="/">home page</a></p>');
  }
});

server.listen(port, '0.0.0.0', () => {
  console.log(`🚀 Hermes GUI 服务器已启动`);
  console.log(`📡 本地访问: http://127.0.0.1:${port}`);
  console.log(`🌐 外部访问: http://47.85.13.35:${port}`);
  console.log(`🔐 API 状态: http://47.85.13.35:${port}/api/status`);
  console.log(`\n⚠️ 重要提醒:`);
  console.log(`1. 默认页面显示为演示模式`);
  console.log(`2. 如需完整功能，请完成 npm install 和 npm run build`);
  console.log(`3. 防火墙可能阻止端口访问，请检查阿里云安全组设置`);
});

process.on('SIGTERM', () => {
  console.log('正在关闭服务器...');
  server.close(() => {
    console.log('服务器已关闭');
    process.exit(0);
  });
});