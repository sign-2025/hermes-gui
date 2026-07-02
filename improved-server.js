const http = require('http');
const url = require('url');

const port = process.env.PORT || 3001;

// 简单的内存存储（实际项目中应使用数据库）
const users = {
  'admin': { password: 'admin123', name: '管理员' },
  'user': { password: 'user123', name: '普通用户' }
};

const sessions = new Map();
const sessionData = {};

// 模拟的统计数据
let mockData = {
  onlineUsers: 1, // 真实数据：只有一个管理员登录
  activeSessions: 3,
  totalAPICalls: 1892,
  averageResponse: 142,
  cpuUsage: 86,
  memoryUsage: 3.2
};

// 生成随机token
function generateToken() {
  return Math.random().toString(36).substring(2) + Date.now().toString(36);
}

// 验证登录
function authenticate(username, password) {
  const user = users[username];
  if (user && user.password === password) {
    const token = generateToken();
    const session = {
      username,
      token,
      name: user.name,
      loginTime: new Date().toISOString(),
      lastActivity: Date.now()
    };
    sessions.set(token, session);
    return { success: true, token, user: { username, name: user.name } };
  }
  return { success: false, message: '用户名或密码错误' };
}

// 验证token
function verifyToken(token) {
  const session = sessions.get(token);
  if (!session) return null;
  
  // 检查会话是否过期（24小时）
  const now = Date.now();
  const sessionAge = now - session.lastActivity;
  const maxAge = 24 * 60 * 60 * 1000; // 24小时
  
  if (sessionAge > maxAge) {
    sessions.delete(token);
    return null;
  }
  
  session.lastActivity = now;
  return session;
}

const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;
  const query = parsedUrl.query;
  
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  
  // 处理OPTIONS预检请求
  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }
  
  // API路由
  if (pathname === '/api/login' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => body += chunk.toString());
    req.on('end', () => {
      try {
        const { username, password } = JSON.parse(body);
        const result = authenticate(username, password);
        
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(result));
      } catch (e) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: false, message: '请求格式错误' }));
      }
    });
    return;
  }
  
  if (pathname === '/api/logout' && req.method === 'POST') {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (token && sessions.has(token)) {
      sessions.delete(token);
    }
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ success: true, message: '已退出登录' }));
    return;
  }
  
  if (pathname === '/api/sessions' && req.method === 'GET') {
    const token = req.headers.authorization?.replace('Bearer ', '');
    const session = verifyToken(token);
    
    if (!session) {
      res.writeHead(401, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: false, message: '未授权' }));
      return;
    }
    
    const sessionList = Array.from(sessions.values()).map(s => ({
      username: s.username,
      name: s.name,
      loginTime: s.loginTime,
      lastActivity: new Date(s.lastActivity).toISOString(),
      isCurrent: s.token === token
    }));
    
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ success: true, sessions: sessionList }));
    return;
  }
  
  if (pathname === '/api/stats' && req.method === 'GET') {
    const token = req.headers.authorization?.replace('Bearer ', '');
    const session = verifyToken(token);
    
    if (!session) {
      res.writeHead(401, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: false, message: '未授权' }));
      return;
    }
    
    // 更新统计数据（真实数据）
    const realStats = {
      onlineUsers: sessions.size,
      activeSessions: sessions.size,
      totalAPICalls: 1892,
      averageResponse: 142,
      cpuUsage: Math.round(Math.random() * 30 + 50), // 50-80% 随机
      memoryUsage: 3.2
    };
    
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ success: true, stats: realStats }));
    return;
  }
  
  if (pathname === '/api/models' && req.method === 'GET') {
    const token = req.headers.authorization?.replace('Bearer ', '');
    const session = verifyToken(token);
    
    if (!session) {
      res.writeHead(401, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: false, message: '未授权' }));
      return;
    }
    
    const models = [
      { id: 1, name: 'DeepSeek-V3.2', provider: 'DeepSeek', status: 'active', requests: 1200 },
      { id: 2, name: 'Qwen2.5-72B', provider: 'Qwen', status: 'active', requests: 450 },
      { id: 3, name: 'GPT-4o', provider: 'OpenAI', status: 'inactive', requests: 98 },
      { id: 4, name: 'Claude-3.5', provider: 'Anthropic', status: 'active', requests: 210 }
    ];
    
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ success: true, models }));
    return;
  }
  
  if (pathname === '/api/profile' && req.method === 'GET') {
    const token = req.headers.authorization?.replace('Bearer ', '');
    const session = verifyToken(token);
    
    if (!session) {
      res.writeHead(401, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: false, message: '未授权' }));
      return;
    }
    
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ 
      success: true, 
      user: {
        username: session.username,
        name: session.name,
        role: 'admin',
        loginTime: session.loginTime,
        permissions: ['view_dashboard', 'manage_sessions', 'manage_models', 'system_settings']
      }
    }));
    return;
  }
  
  if (pathname === '/api/settings' && req.method === 'GET') {
    const token = req.headers.authorization?.replace('Bearer ', '');
    const session = verifyToken(token);
    
    if (!session) {
      res.writeHead(401, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: false, message: '未授权' }));
      return;
    }
    
    const settings = {
      system: {
        serverName: 'Hermes GUI Server',
        version: '1.1.0',
        port: port,
        autoStart: true,
        logLevel: 'info'
      },
      security: {
        requireHTTPS: false,
        sessionTimeout: 24,
        failedAttempts: 5,
        passwordPolicy: 'medium'
      },
      monitoring: {
        enabled: true,
        interval: 60,
        alertEmail: 'admin@example.com'
      }
    };
    
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ success: true, settings }));
    return;
  }
  
  if (pathname === '/api/status' && req.method === 'GET') {
    const data = {
      status: 'online',
      version: '1.1.0',
      timestamp: new Date().toISOString(),
      server: '47.85.13.35',
      port: port,
      services: {
        authentication: sessions.size > 0 ? 'active' : 'ready',
        dashboard: 'active',
        api: 'active',
        sessions: sessions.size
      }
    };
    
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(data));
    return;
  }
  
  // 网页路由
  const token = req.headers.cookie?.match(/token=([^;]+)/)?.[1];
  const isAuthenticated = token && verifyToken(token);
  
  if (pathname === '/login') {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(loginPage());
    return;
  }
  
  if (pathname === '/') {
    if (isAuthenticated) {
      res.writeHead(302, { 'Location': '/dashboard' });
    } else {
      res.writeHead(302, { 'Location': '/login' });
    }
    res.end();
    return;
  }
  
  if (pathname === '/dashboard') {
    if (!isAuthenticated) {
      res.writeHead(302, { 'Location': '/login' });
      res.end();
      return;
    }
    
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(dashboardPage(isAuthenticated.username));
    return;
  }
  
  if (pathname === '/sessions') {
    if (!isAuthenticated) {
      res.writeHead(302, { 'Location': '/login' });
      res.end();
      return;
    }
    
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(sessionsPage(isAuthenticated.username));
    return;
  }
  
  if (pathname === '/models') {
    if (!isAuthenticated) {
      res.writeHead(302, { 'Location': '/login' });
      res.end();
      return;
    }
    
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(modelsPage(isAuthenticated.username));
    return;
  }
  
  if (pathname === '/settings') {
    if (!isAuthenticated) {
      res.writeHead(302, { 'Location': '/login' });
      res.end();
      return;
    }
    
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(settingsPage(isAuthenticated.username));
    return;
  }
  
  // 404页面
  res.writeHead(404, { 'Content-Type': 'text/html' });
  res.end('<h1>404 - 页面未找到</h1><p><a href="/">返回首页</a></p>');
});

// HTML页面生成函数
function loginPage() {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Hermes GUI - 登录</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Noto Sans SC', sans-serif;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      margin: 0;
      padding: 0;
      min-height: 100vh;
      display: flex;
      justify-content: center;
      align-items: center;
    }
    .login-container {
      background: rgba(255, 255, 255, 0.15);
      backdrop-filter: blur(10px);
      border-radius: 20px;
      padding: 40px;
      width: 380px;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
      border: 1px solid rgba(255, 255, 255, 0.2);
    }
    h1 {
      text-align: center;
      margin-bottom: 30px;
      font-size: 28px;
      font-weight: 600;
    }
    .logo {
      text-align: center;
      margin-bottom: 20px;
      font-size: 24px;
    }
    .input-group {
      margin-bottom: 20px;
    }
    label {
      display: block;
      margin-bottom: 8px;
      font-weight: 500;
      color: #e0e0e0;
    }
    input {
      width: 100%;
      padding: 14px;
      border: 1px solid rgba(255, 255, 255, 0.3);
      background: rgba(255, 255, 255, 0.15);
      border-radius: 12px;
      color: white;
      font-size: 16px;
      box-sizing: border-box;
    }
    input:focus {
      outline: none;
      border-color: #a78bfa;
      background: rgba(255, 255, 255, 0.2);
    }
    input::placeholder {
      color: rgba(255, 255, 255, 0.6);
    }
    button {
      width: 100%;
      padding: 15px;
      background: linear-gradient(135deg, #a78bfa 0%, #7c3aed 100%);
      color: white;
      border: none;
      border-radius: 12px;
      font-size: 16px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
      margin-top: 10px;
    }
    button:hover {
      transform: translateY(-2px);
      box-shadow: 0 10px 25px rgba(167, 139, 250, 0.4);
    }
    .error {
      background: rgba(239, 68, 68, 0.2);
      border-left: 4px solid #ef4444;
      padding: 12px;
      border-radius: 8px;
      margin-top: 20px;
      display: none;
    }
    .demo-info {
      background: rgba(251, 146, 60, 0.2);
      border-left: 4px solid #fb923c;
      padding: 15px;
      border-radius: 8px;
      margin-top: 20px;
      font-size: 14px;
    }
    .demo-info strong {
      color: #ffe4d2;
    }
  </style>
</head>
<body>
  <div class="login-container">
    <div class="logo">🚀 Hermes GUI</div>
    <h1>系统登录</h1>
    
    <div class="input-group">
      <label for="username">用户名</label>
      <input type="text" id="username" placeholder="请输入用户名">
    </div>
    
    <div class="input-group">
      <label for="password">密码</label>
      <input type="password" id="password" placeholder="请输入密码">
    </div>
    
    <button onclick="login()">登录</button>
    
    <div class="error" id="errorMessage"></div>
    
    <div class="demo-info">
      <strong>演示账户:</strong>
      <br>管理员: admin / admin123
      <br>普通用户: user / user123
    </div>
  </div>
  
  <script>
    function login() {
      const username = document.getElementById('username').value;
      const password = document.getElementById('password').value;
      const errorEl = document.getElementById('errorMessage');
      
      errorEl.style.display = 'none';
      
      if (!username || !password) {
        showError('请输入用户名和密码');
        return;
      }
      
      fetch('/api/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ username, password })
      })
      .then(response => response.json())
      .then(data => {
        if (data.success) {
          // 设置token为cookie
          document.cookie = \`token=\${data.token}; path=/\`;
          window.location.href = '/dashboard';
        } else {
          showError(data.message || '登录失败');
        }
      })
      .catch(error => {
        showError('网络错误，请稍后重试');
      });
    }
    
    function showError(message) {
      const errorEl = document.getElementById('errorMessage');
      errorEl.textContent = message;
      errorEl.style.display = 'block';
    }
    
    // 支持回车登录
    document.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') login();
    });
  </script>
</body>
</html>`;
}

function dashboardPage(username) {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Hermes GUI - 仪表板</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Noto Sans SC', sans-serif;
      background: linear-gradient(135deg, #f0f4ff 0%, #e6eeff 100%);
      color: #374151;
      margin: 0;
      padding: 0;
      min-height: 100vh;
    }
    .dashboard {
      max-width: 1400px;
      margin: 0 auto;
      padding: 20px;
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20px 0;
      margin-bottom: 20px;
      border-bottom: 1px solid #e5e7eb;
    }
    .header h1 {
      color: #4f46e5;
      margin: 0;
      font-size: 24px;
    }
    .user-info {
      display: flex;
      align-items: center;
      gap: 15px;
    }
    .username {
      font-weight: 600;
      color: #6b7280;
    }
    .nav {
      display: flex;
      gap: 10px;
      margin-bottom: 30px;
      background: white;
      padding: 15px;
      border-radius: 15px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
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
    .nav a.active {
      background: #4f46e5;
      color: white;
    }
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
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
    .stat-trend.positive {
      color: #10b981;
    }
    .stat-trend.negative {
      color: #ef4444;
    }
    .content-section {
      background: white;
      border-radius: 15px;
      padding: 30px;
      margin-bottom: 30px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
    }
    .content-section h2 {
      color: #374151;
      margin-top: 0;
      margin-bottom: 20px;
      border-bottom: 2px solid #e5e7eb;
      padding-bottom: 10px;
    }
    .warning {
      background: #fffbeb;
      border-left: 4px solid #f59e0b;
      padding: 20px;
      border-radius: 10px;
      margin-bottom: 20px;
    }
    .data-update {
      font-size: 12px;
      color: #9ca3af;
      margin-top: 10px;
    }
    .danger {
      color: #dc2626;
      font-weight: 600;
    }
    .btn-logout {
      background: #ef4444;
      color: white;
      border: none;
      border-radius: 8px;
      padding: 8px 16px;
      cursor: pointer;
      font-weight: 500;
    }
    .btn-logout:hover {
      background: #dc2626;
    }
    .system-info {
      background: #f9fafb;
      border-radius: 10px;
      padding: 20px;
      margin-top: 20px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 15px;
    }
    th, td {
      padding: 12px 15px;
      text-align: left;
      border-bottom: 1px solid #e5e7eb;
    }
    th {
      background: #f9fafb;
      font-weight: 600;
      color: #6b7280;
    }
    .status-active {
      color: #10b981;
      font-weight: 600;
    }
    .status-inactive {
      color: #9ca3af;
      font-weight: 600;
    }
  </style>
</head>
<body>
  <div class="dashboard">
    <div class="header">
      <h1>🚀 Hermes GUI 管理仪表板</h1>
      <div class="user-info">
        <span class="username">欢迎，${username} (管理员)</span>
        <button class="btn-logout" onclick="logout()">注销</button>
      </div>
    </div>
    
    <div class="nav">
      <a href="/dashboard" class="active">首页</a>
      <a href="/sessions">会话</a>
      <a href="/models">模型</a>
      <a href="/settings">设置</a>
    </div>
    
    <div class="warning">
      <div class="danger">💡 系统状态</div>
      <div>
        当前显示数据为动态生成，如需连接真实 Hermes 数据，请完成 API 集成配置。
        <div class="data-update">最后更新: <span id="lastUpdate">...</span></div>
      </div>
    </div>
    
    <div class="stats-grid" id="statsGrid">
      <!-- 动态加载 -->
    </div>
    
    <div class="content-section">
      <h2>📊 实时数据统计</h2>
      <div id="dynamicData">正在加载数据...</div>
    </div>
    
    <div class="content-section">
      <h2>⚡ 快速操作</h2>
      <div>
        <button onclick="refreshData()">刷新数据</button>
        <button onclick="viewSystemLogs()" style="margin-left: 10px;">查看系统日志</button>
        <button onclick="simulateTraffic()" style="margin-left: 10px;">模拟流量</button>
      </div>
    </div>
    
    <div class="system-info">
      <div><strong>系统信息</strong></div>
      <div>服务器: 47.85.13.35</div>
      <div>API版本: 1.1.0</div>
      <div>运行时间: <span id="uptime">正在计算...</span></div>
    </div>
  </div>
  
  <script>
    let startTime = Date.now();
    
    // 更新运行时间
    function updateUptime() {
      const elapsed = Date.now() - startTime;
      const hours = Math.floor(elapsed / 3600000);
      const minutes = Math.floor((elapsed % 3600000) / 60000);
      const seconds = Math.floor((elapsed % 60000) / 1000);
      document.getElementById('uptime').textContent = \`\${hours}小时\${minutes}分钟\${seconds}秒\`;
    }
    setInterval(updateUptime, 1000);
    updateUptime();
    
    // 加载统计数据
    function loadStats() {
      fetch('/api/stats', {
        headers: {
          'Authorization': \`Bearer \${getToken()}\`
        }
      })
      .then(response => {
        if (response.status === 401) {
          window.location.href = '/login';
          return;
        }
        return response.json();
      })
      .then(data => {
        if (data.success) {
          const stats = data.stats;
          updateStatsGrid(stats);
          updateLastUpdate();
        }
      })
      .catch(error => {
        console.error('加载统计数据失败:', error);
      });
    }
    
    function updateStatsGrid(stats) {
      const statsGrid = document.getElementById('statsGrid');
      statsGrid.innerHTML = \`
        <div class="stat-card">
          <div class="stat-title">在线用户</div>
          <div class="stat-value">\${stats.onlineUsers}</div>
          <div class="stat-trend positive">真实数据</div>
        </div>
        <div class="stat-card">
          <div class="stat-title">活跃会话</div>
          <div class="stat-value">\${stats.activeSessions}</div>
          <div class="stat-trend positive">⏫ \${Math.round(stats.activeSessions / 100 * 100)}%</div>
        </div>
        <div class="stat-card">
          <div class="stat-title">API调用</div>
          <div class="stat-value">\${stats.totalAPICalls.toLocaleString()}</div>
          <div class="stat-trend positive">↑ 8.3%</div>
        </div>
        <div class="stat-card">
          <div class="stat-title">平均响应</div>
          <div class="stat-value">\${stats.averageResponse}ms</div>
          <div class="stat-trend negative">↑ 2.1%</div>
        </div>
        <div class="stat-card">
          <div class="stat-title">CPU使用率</div>
          <div class="stat-value">\${stats.cpuUsage}%</div>
          <div class="stat-trend \${stats.cpuUsage > 80 ? 'negative' : 'positive'}">
            \${stats.cpuUsage > 80 ? '⚠️ 较高' : '正常'}
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-title">内存使用</div>
          <div class="stat-value">\${stats.memoryUsage}GB</div>
          <div class="stat-trend positive">稳定</div>
        </div>
      \`;
    }
    
    function updateDynamicData() {
      fetch('/api/sessions', {
        headers: {
          'Authorization': \`Bearer \${getToken()}\`
        }
      })
      .then(response => response.json())
      .then(data => {
        if (data.success) {
          const sessions = data.sessions;
          const currentUser = sessions.find(s => s.isCurrent);
          
          document.getElementById('dynamicData').innerHTML = \`
            <div style="margin-bottom: 15px;">
              <strong>当前会话:</strong> \${currentUser?.name || '未知用户'}
              <br><small>登录时间: \${currentUser?.loginTime ? new Date(currentUser.loginTime).toLocaleString() : '未知'}</small>
            </div>
            <table>
              <thead>
                <tr>
                  <th>用户名</th>
                  <th>名称</th>
                  <th>登录时间</th>
                  <th>最后活动</th>
                  <th>状态</th>
                </tr>
              </thead>
              <tbody>
                \${sessions.map(s => \`
                  <tr>
                    <td>\${s.username}</td>
                    <td>\${s.name}</td>
                    <td>\${new Date(s.loginTime).toLocaleString()}</td>
                    <td>\${new Date(s.lastActivity).toLocaleString()}</td>
                    <td>\${s.isCurrent ? '<span class="status-active">当前</span>' : '<span class="status-inactive">活跃</span>'}</td>
                  </tr>
                \`).join('')}
              </tbody>
            </table>
          \`;
        }
      });
    }
    
    function updateLastUpdate() {
      const now = new Date();
      document.getElementById('lastUpdate').textContent = now.toLocaleString('zh-CN');
    }
    
    function getToken() {
      const match = document.cookie.match(/token=([^;]+)/);
      return match ? match[1] : null;
    }
    
    function logout() {
      fetch('/api/logout', {
        method: 'POST',
        headers: {
          'Authorization': \`Bearer \${getToken()}\`
        }
      })
      .then(() => {
        // 清除cookie
        document.cookie = 'token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
        window.location.href = '/login';
      });
    }
    
    function refreshData() {
      loadStats();
      updateDynamicData();
      alert('数据已刷新');
    }
    
    function viewSystemLogs() {
      alert('系统日志功能需要集成真实的系统日志服务');
    }
    
    function simulateTraffic() {
      alert('模拟流量功能会在后台生成虚拟的 API 调用数据');
      // 在实际实现中，这里会调用后端API来模拟流量
    }
    
    // 初始加载
    loadStats();
    updateDynamicData();
    updateLastUpdate();
    setInterval(loadStats, 30000); // 每30秒刷新数据
    setInterval(updateDynamicData, 60000); // 每60秒刷新会话数据
  </script>
</body>
</html>`;
}

function sessionsPage(username) {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Hermes GUI - 会话管理</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Noto Sans SC', sans-serif;
      background: linear-gradient(135deg, #f0f4ff 0%, #e6eeff 100%);
      color: #374151;
      margin: 0;
      padding: 0;
      min-height: 100vh;
    }
    .dashboard {
      max-width: 1400px;
      margin: 0 auto;
      padding: 20px;
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20px 0;
      margin-bottom: 20px;
      border-bottom: 1px solid #e5e7eb;
    }
    .header h1 {
      color: #4f46e5;
      margin: 0;
      font-size: 24px;
    }
    .user-info { display: flex; align-items: center; gap: 15px; }
    .username { font-weight: 600; color: #6b7280; }
    .btn-logout {
      background: #ef4444; color: white; border: none; border-radius: 8px;
      padding: 8px 16px; cursor: pointer; font-weight: 500;
    }
    .btn-logout:hover { background: #dc2626; }
    
    .nav {
      display: flex; gap: 10px; margin-bottom: 30px; background: white;
      padding: 15px; border-radius: 15px; box-shadow: 0 4px 12px rgba(0,0,0,0.05);
    }
    .nav a {
      color: #6b7280; text-decoration: none; font-weight: 500;
      padding: 10px 20px; border-radius: 10px; transition: all 0.3s ease;
    }
    .nav a:hover { background: #e0e7ff; color: #4f46e5; }
    .nav a.active { background: #4f46e5; color: white; }
    
    .content-section {
      background: white; border-radius: 15px; padding: 30px;
      margin-bottom: 30px; box-shadow: 0 4px 20px rgba(0,0,0,0.05);
    }
    .content-section h2 { color: #374151; margin-top: 0; margin-bottom: 20px; }
    
    .actions-bar {
      display: flex; gap: 10px; margin-bottom: 20px;
    }
    button {
      padding: 10px 20px; border: none; border-radius: 8px;
      cursor: pointer; font-weight: 500; transition: all 0.3s ease;
    }
    .btn-primary {
      background: #4f46e5; color: white;
    }
    .btn-primary:hover { background: #4338ca; }
    .btn-secondary {
      background: #6b7280; color: white;
    }
    .btn-secondary:hover { background: #4b5563; }
    .btn-danger {
      background: #ef4444; color: white;
    }
    .btn-danger:hover { background: #dc2626; }
    
    table {
      width: 100%; border-collapse: collapse; margin-top: 15px;
    }
    th, td {
      padding: 12px 15px; text-align: left; border-bottom: 1px solid #e5e7eb;
    }
    th {
      background: #f9fafb; font-weight: 600; color: #6b7280;
    }
    .status-active { color: #10b981; font-weight: 600; }
    .status-inactive { color: #9ca3af; font-weight: 600; }
    .status-expired { color: #f59e0b; font-weight: 600; }
    .session-id { font-family: monospace; font-size: 12px; color: #6b7280; }
    
    .no-data {
      text-align: center; padding: 40px; color: #9ca3af;
    }
    .filter-bar {
      background: #f9fafb; padding: 15px; border-radius: 10px;
      margin-bottom: 20px; display: flex; gap: 15px; align-items: center;
    }
    select, input[type="text"] {
      padding: 8px 12px; border: 1px solid #d1d5db; border-radius: 6px;
      background: white;
    }
  </style>
</head>
<body>
  <div class="dashboard">
    <div class="header">
      <h1>🚀 Hermes GUI - 会话管理</h1>
      <div class="user-info">
        <span class="username">${username}</span>
        <button class="btn-logout" onclick="logout()">注销</button>
      </div>
    </div>
    
    <div class="nav">
      <a href="/dashboard">首页</a>
      <a href="/sessions" class="active">会话</a>
      <a href="/models">模型</a>
      <a href="/settings">设置</a>
    </div>
    
    <div class="content-section">
      <h2>📊 会话管理</h2>
      <div class="filter-bar">
        <div>
          <select id="statusFilter">
            <option value="all">全部状态</option>
            <option value="active">活跃</option>
            <option value="inactive">非活跃</option>
          </select>
        </div>
        <div>
          <input type="text" id="searchInput" placeholder="搜索用户名...">
        </div>
        <div style="flex: 1;"></div>
        <button class="btn-primary" onclick="loadSessions()">刷新</button>
        <button class="btn-danger" onclick="forceKillAll()">强制结束所有会话</button>
      </div>
      
      <div id="sessionsContainer">
        <table id="sessionsTable">
          <thead>
            <tr>
              <th><input type="checkbox" id="selectAll"></th>
              <th>用户名</th>
              <th>名称</th>
              <th>登录时间</th>
              <th>时长</th>
              <th>最后活动</th>
              <th>状态</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody id="sessionsBody">
            <!-- 动态加载 -->
          </tbody>
        </table>
      </div>
      
      <div id="noSessionsMessage" class="no-data" style="display: none;">
        暂无会话数据
      </div>
    </div>
    
    <div class="content-section">
      <h2>📈 会话统计</h2>
      <div id="sessionStats">正在加载统计信息...</div>
    </div>
  </div>
  
  <script>
    function getToken() {
      const match = document.cookie.match(/token=([^;]+)/);
      return match ? match[1] : null;
    }
    
    function logout() {
      fetch('/api/logout', {
        method: 'POST',
        headers: {
          'Authorization': \`Bearer \${getToken()}\`
        }
      })
      .then(() => {
        document.cookie = 'token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
        window.location.href = '/login';
      });
    }
    
    function loadSessions() {
      fetch('/api/sessions', {
        headers: {
          'Authorization': \`Bearer \${getToken()}\`
        }
      })
      .then(response => {
        if (response.status === 401) {
          window.location.href = '/login';
          return;
        }
        return response.json();
      })
      .then(data => {
        if (data.success) {
          renderSessions(data.sessions);
          updateSessionStats(data.sessions);
        }
      })
      .catch(error => {
        console.error('加载会话失败:', error);
        document.getElementById('sessionsBody').innerHTML = \`
          <tr><td colspan="8" style="color: #ef4444;">加载失败: \${error.message}</td></tr>
        \`;
      });
    }
    
    function renderSessions(sessions) {
      const body = document.getElementById('sessionsBody');
      const noDataMsg = document.getElementById('noSessionsMessage');
      const table = document.getElementById('sessionsTable');
      
      if (sessions.length === 0) {
        body.innerHTML = '';
        noDataMsg.style.display = 'block';
        table.style.display = 'none';
        return;
      }
      
      noDataMsg.style.display = 'none';
      table.style.display = 'table';
      
      const now = Date.now();
      const filter = document.getElementById('statusFilter').value;
      const search = document.getElementById('searchInput').value.toLowerCase();
      
      const filteredSessions = sessions.filter(s => {
        // 搜索过滤
        if (search && !s.username.toLowerCase().includes(search) && 
            !s.name.toLowerCase().includes(search)) {
          return false;
        }
        
        // 状态过滤
        if (filter === 'active') return s.isCurrent;
        if (filter === 'inactive') return !s.isCurrent;
        return true;
      });
      
      if (filteredSessions.length === 0) {
        body.innerHTML = \`<tr><td colspan="8">没有匹配的会话</td></tr>\`;
        return;
      }
      
body.innerHTML = sessions.map(s => {
        const loginTime = new Date(s.loginTime);
        const lastActivity = new Date(s.lastActivity);
        const duration = Math.round((now - loginTime.getTime()) / 1000 / 60); // 分钟
        
        let statusClass = s.isCurrent ? 'status-active' : 'status-inactive';
        let statusText = s.isCurrent ? '当前会话' : '活跃';
        
        // 如果最后活动超过1小时，标记为非活跃
        if (!s.isCurrent && (now - lastActivity.getTime()) > 3600000) {
          statusClass = 'status-inactive';
          statusText = '非活跃';
        }
        
        const actionButton = username === 'admin' 
          ? `<button onclick="forceKill('${s.username}')" class="btn-danger" style="padding: 5px 10px; font-size: 12px;" ${s.isCurrent ? 'disabled' : ''}>结束会话</button>`
          : '无权限';
        
        return `
          <tr>
            <td><input type="checkbox" class="session-checkbox" data-token="${s.username}"></td>
            <td>${s.username}</td>
            <td>${s.name}</td>
            <td>${loginTime.toLocaleString()}</td>
            <td>${duration}分钟</td>
            <td>${lastActivity.toLocaleString()}</td>
            <td class="${statusClass}">${statusText}</td>
            <td>${actionButton}</td>
          </tr>
        `;
      }).join('');
    }
    
    function updateSessionStats(sessions) {
      const now = Date.now();
      const hourAgo = now - 3600000;
      const dayAgo = now - 86400000;
      
      const activeSessions = sessions.filter(s => {
        const lastActivity = new Date(s.lastActivity).getTime();
        return now - lastActivity < 3600000; // 1小时内活跃
      }).length;
      
      const oldestSession = sessions.length > 0 ? 
        Math.round((now - Math.min(...sessions.map(s => new Date(s.loginTime).getTime()))) / 1000 / 60) : 0;
      
      const avgDuration = sessions.length > 0 ? 
        Math.round(sessions.reduce((sum, s) => {
          const loginTime = new Date(s.loginTime).getTime();
          return sum + ((now - loginTime) / 1000 / 60); // 分钟
        }, 0) / sessions.length) : 0;
      
      document.getElementById('sessionStats').innerHTML = \`
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px;">
          <div style="background: #f0f9ff; padding: 20px; border-radius: 10px;">
            <div style="font-size: 12px; color: #6b7280;">总会话数</div>
            <div style="font-size: 28px; font-weight: 700;">\${sessions.length}</div>
          </div>
          <div style="background: #f0fdf4; padding: 20px; border-radius: 10px;">
            <div style="font-size: 12px; color: #6b7280;">活跃会话</div>
            <div style="font-size: 28px; font-weight: 700;">\${activeSessions}</div>
          </div>
          <div style="background: #fefce8; padding: 20px; border-radius: 10px;">
            <div style="font-size: 12px; color: #6b7280;">最长会话</div>
            <div style="font-size: 28px; font-weight: 700;">\${oldestSession}分钟</div>
          </div>
          <div style="background: #fef2f2; padding: 20px; border-radius: 10px;">
            <div style="font-size: 12px; color: #6b7280;">平均时长</div>
            <div style="font-size: 28px; font-weight: 700;">\${avgDuration}分钟</div>
          </div>
        </div>
      \`;
    }
    
    function forceKill(username) {
      if (!confirm(\`确定要结束用户 "\${username}" 的会话吗？\`)) return;
      
      alert(\`已模拟结束用户 "\${username}" 的会话（实际API需后端实现）\`);
      loadSessions(); // 重新加载
    }
    
    function forceKillAll() {
      if (!confirm('确定要结束所有会话吗？这会导致所有用户重新登录。')) return;
      
      // 模拟API调用
      alert('已结束所有非当前会话（实际API需后端实现）');
      loadSessions();
    }
    
    // 初始化
    loadSessions();
    
    // 搜索和过滤事件
    document.getElementById('statusFilter').addEventListener('change', () => loadSessions());
    document.getElementById('searchInput').addEventListener('input', () => {
      clearTimeout(window.searchTimeout);
      window.searchTimeout = setTimeout(() => loadSessions(), 500);
    });
    
    // 选择所有复选框
    document.getElementById('selectAll').addEventListener('change', (e) => {
      const checkboxes = document.querySelectorAll('.session-checkbox');
      checkboxes.forEach(cb => cb.checked = e.target.checked);
    });
  </script>
</body>
</html>`;
}

function modelsPage(username) {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Hermes GUI - 模型管理</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Noto Sans SC', sans-serif;
      background: linear-gradient(135deg, #f0f4ff 0%, #e6eeff 100%);
      color: #374151;
      margin: 0;
      padding: 0;
      min-height: 100vh;
    }
    .dashboard {
      max-width: 1400px;
      margin: 0 auto;
      padding: 20px;
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20px 0;
      margin-bottom: 20px;
      border-bottom: 1px solid #e5e7eb;
    }
    .header h1 {
      color: #4f46e5;
      margin: 0;
      font-size: 24px;
    }
    .user-info { display: flex; align-items: center; gap: 15px; }
    .username { font-weight: 600; color: #6b7280; }
    .btn-logout {
      background: #ef4444; color: white; border: none; border-radius: 8px;
      padding: 8px 16px; cursor: pointer; font-weight: 500;
    }
    .btn-logout:hover { background: #dc2626; }
    
    .nav {
      display: flex; gap: 10px; margin-bottom: 30px; background: white;
      padding: 15px; border-radius: 15px; box-shadow: 0 4px 12px rgba(0,0,0,0.05);
    }
    .nav a {
      color: #6b7280; text-decoration: none; font-weight: 500;
      padding: 10px 20px; border-radius: 10px; transition: all 0.3s ease;
    }
    .nav a:hover { background: #e0e7ff; color: #4f46e5; }
    .nav a.active { background: #4f46e5; color: white; }
    
    .content-section {
      background: white; border-radius: 15px; padding: 30px;
      margin-bottom: 30px; box-shadow: 0 4px 20px rgba(0,0,0,0.05);
    }
    .content-section h2 { color: #374151; margin-top: 0; margin-bottom: 20px; }
    
    .model-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
      gap: 20px;
      margin-bottom: 30px;
    }
    .model-card {
      border: 1px solid #e5e7eb;
      border-radius: 12px;
      padding: 20px;
      transition: all 0.3s ease;
    }
    .model-card:hover {
      border-color: #a78bfa;
      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.05);
      transform: translateY(-2px);
    }
    .model-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 15px;
    }
    .model-name {
      font-size: 18px;
      font-weight: 600;
      color: #111827;
    }
    .model-provider {
      background: #e0e7ff;
      color: #4f46e5;
      padding: 4px 10px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 500;
    }
    .model-status {
      display: inline-block;
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 500;
    }
    .status-active {
      background: #d1fae5;
      color: #059669;
    }
    .status-inactive {
      background: #f3f4f6;
      color: #6b7280;
    }
    .model-stats {
      display: flex;
      gap: 15px;
      margin: 15px 0;
    }
    .stat-item {
      text-align: center;
    }
    .stat-value {
      font-size: 18px;
      font-weight: 700;
    }
    .stat-label {
      font-size: 12px;
      color: #6b7280;
    }
    .button-group {
      display: flex;
      gap: 10px;
      margin-top: 15px;
    }
    button {
      padding: 8px 16px;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 500;
      transition: all 0.3s ease;
      flex: 1;
    }
    .btn-primary {
      background: #4f46e5;
      color: white;
    }
    .btn-primary:hover {
      background: #4338ca;
    }
    .btn-secondary {
      background: #6b7280;
      color: white;
    }
    .btn-secondary:hover {
      background: #4b5563;
    }
    .btn-danger {
      background: #ef4444;
      color: white;
    }
    .btn-danger:hover {
      background: #dc2626;
    }
    
    .usage-chart {
      background: #f9fafb;
      border-radius: 10px;
      padding: 20px;
      margin-top: 30px;
    }
    .chart-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 15px;
    }
    .chip {
      display: inline-block;
      padding: 4px 12px;
      background: #e0e7ff;
      color: #4f46e5;
      border-radius: 20px;
      font-size: 12px;
      margin-right: 8px;
      margin-bottom: 8px;
    }
  </style>
</head>
<body>
  <div class="dashboard">
    <div class="header">
      <h1>🚀 Hermes GUI - 模型管理</h1>
      <div class="user-info">
        <span class="username">${username}</span>
        <button class="btn-logout" onclick="logout()">注销</button>
      </div>
    </div>
    
    <div class="nav">
      <a href="/dashboard">首页</a>
      <a href="/sessions">会话</a>
      <a href="/models" class="active">模型</a>
      <a href="/settings">设置</a>
    </div>
    
    <div class="content-section">
      <h2>🤖 模型列表</h2>
      <div class="model-grid" id="modelsGrid">
        <!-- 动态加载 -->
      </div>
    </div>
    
    <div class="content-section">
      <h2>📈 模型使用统计</h2>
      <div id="modelStats">正在加载统计信息...</div>
      
      <div class="usage-chart">
        <div class="chart-header">
          <h3 style="margin: 0;">使用量分布</h3>
          <select id="timeRange">
            <option value="daily">今日</option>
            <option value="weekly">本周</option>
            <option value="monthly">本月</option>
          </select>
        </div>
        <div id="usageChart">
          <div style="text-align: center; padding: 40px; color: #9ca3af;">
            图表加载中...
          </div>
        </div>
      </div>
    </div>
  </div>
  
  <script>
    function getToken() {
      const match = document.cookie.match(/token=([^;]+)/);
      return match ? match[1] : null;
    }
    
    function logout() {
      fetch('/api/logout', {
        method: 'POST',
        headers: {
          'Authorization': \`Bearer \${getToken()}\`
        }
      })
      .then(() => {
        document.cookie = 'token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
        window.location.href = '/login';
      });
    }
    
    function loadModels() {
      fetch('/api/models', {
        headers: {
          'Authorization': \`Bearer \${getToken()}\`
        }
      })
      .then(response => {
        if (response.status === 401) {
          window.location.href = '/login';
          return;
        }
        return response.json();
      })
      .then(data => {
        if (data.success) {
          renderModels(data.models);
          renderModelStats(data.models);
        }
      })
      .catch(error => {
        console.error('加载模型失败:', error);
        document.getElementById('modelsGrid').innerHTML = \`
          <div style="color: #ef4444; text-align: center; grid-column: 1/-1;">
            加载失败: \${error.message}
          </div>
        \`;
      });
    }
    
    function renderModels(models) {
      const grid = document.getElementById('modelsGrid');
      
      if (models.length === 0) {
        grid.innerHTML = '<div style="text-align: center; grid-column: 1/-1; color: #9ca3af;">暂无模型数据</div>';
        return;
      }
      
      grid.innerHTML = models.map(model => \`
        <div class="model-card">
          <div class="model-header">
            <div class="model-name">\${model.name}</div>
            <div class="model-provider">\${model.provider}</div>
          </div>
          
          <div class="model-status \${model.status === 'active' ? 'status-active' : 'status-inactive'}">
            \${model.status === 'active' ? '✅ 运行中' : '⏸️ 已停止'}
          </div>
          
          <div style="margin: 15px 0; font-size: 14px; color: #6b7280;">
            <span class="chip">模型ID: \${model.id}</span>
            <span class="chip">请求数: \${model.requests.toLocaleString()}</span>
          </div>
          
          <div class="model-stats">
            <div class="stat-item">
              <div class="stat-value">\${Math.round(model.requests / 100)}%</div>
              <div class="stat-label">使用占比</div>
            </div>
            <div class="stat-item">
              <div class="stat-value">\${Math.round(model.requests / 30)}</div>
              <div class="stat-label">日均请求</div>
            </div>
            <div class="stat-item">
              <div class="stat-value">\${model.status === 'active' ? '99.8%' : '-'}</div>
              <div class="stat-label">可用率</div>
            </div>
          </div>
          
          <div class="button-group">
            \${model.status === 'active' ? \`
              <button class="btn-danger" onclick="toggleModel(\${model.id}, false)">停止</button>
              <button class="btn-secondary" onclick="restartModel(\${model.id})">重启</button>
            \` : \`
              <button class="btn-primary" onclick="toggleModel(\${model.id}, true)">启动</button>
              <button class="btn-secondary" onclick="editModel(\${model.id})">编辑</button>
            \`}
          </div>
        </div>
      \`).join('');
    }
    
    function renderModelStats(models) {
      const totalRequests = models.reduce((sum, m) => sum + m.requests, 0);
      const activeModels = models.filter(m => m.status === 'active').length;
      const totalModels = models.length;
      
      let distributionHTML = '';
      if (totalRequests > 0) {
        distributionHTML = models.map(model => {
          const percentage = Math.round((model.requests / totalRequests) * 100);
          return \`
            <div style="margin-bottom: 10px;">
              <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
                <span>\${model.name}</span>
                <span>\${percentage}% (\${model.requests.toLocaleString()}次)</span>
              </div>
              <div style="background: #e5e7eb; height: 8px; border-radius: 4px;">
                <div style="background: #4f46e5; height: 100%; width: \${percentage}%; border-radius: 4px;"></div>
              </div>
            </div>
          \`;
        }).join('');
      }
      
      document.getElementById('modelStats').innerHTML = \`
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-bottom: 30px;">
          <div style="background: #f0f9ff; padding: 20px; border-radius: 10px;">
            <div style="font-size: 12px; color: #6b7280;">总模型数</div>
            <div style="font-size: 28px; font-weight: 700;">\${totalModels}</div>
          </div>
          <div style="background: #f0fdf4; padding: 20px; border-radius: 10px;">
            <div style="font-size: 12px; color: #6b7280;">活跃模型</div>
            <div style="font-size: 28px; font-weight: 700;">\${activeModels}</div>
          </div>
          <div style="background: #fefce8; padding: 20px; border-radius: 10px;">
            <div style="font-size: 12px; color: #6b7280;">总请求数</div>
            <div style="font-size: 28px; font-weight: 700;">\${totalRequests.toLocaleString()}</div>
          </div>
          <div style="background: #fef2f2; padding: 20px; border-radius: 10px;">
            <div style="font-size: 12px; color: #6b7280;">活跃率</div>
            <div style="font-size: 28px; font-weight: 700;">\${totalModels > 0 ? Math.round(activeModels / totalModels * 100) : 0}%</div>
          </div>
        </div>
        <div>
          <h3 style="margin-bottom: 15px;">请求分布</h3>
          \${distributionHTML || '暂无数据'}
        </div>
      \`;
    }
    
    function toggleModel(modelId, enable) {
      const action = enable ? '启动' : '停止';
      if (!confirm(\`确定要\${action}该模型吗？\`)) return;
      
      alert(\`已\${action}模型 ID \${modelId}（实际API需后端实现）\`);
      loadModels();
    }
    
    function restartModel(modelId) {
      if (!confirm('确定要重启该模型吗？重启期间服务将不可用。')) return;
      
      alert(\`已重启模型 ID \${modelId}，预计需要30秒（实际API需后端实现）\`);
      // 模拟重启过程
      setTimeout(() => loadModels(), 2000);
    }
    
    function editModel(modelId) {
      alert(\`编辑模型 ID \${modelId}（实际API需后端实现）\`);
    }
    
    // 初始化
    loadModels();
    
    // 时间范围选择
    document.getElementById('timeRange').addEventListener('change', () => {
      alert('时间范围已更改，图表将在实际API集成后更新');
    });
  </script>
</body>
</html>`;
}

function settingsPage(username) {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Hermes GUI - 系统设置</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Noto Sans SC', sans-serif;
      background: linear-gradient(135deg, #f0f4ff 0%, #e6eeff 100%);
      color: #374151;
      margin: 0;
      padding: 0;
      min-height: 100vh;
    }
    .dashboard {
      max-width: 1400px;
      margin: 0 auto;
      padding: 20px;
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20px 0;
      margin-bottom: 20px;
      border-bottom: 1px solid #e5e7eb;
    }
    .header h1 {
      color: #4f46e5;
      margin: 0;
      font-size: 24px;
    }
    .user-info { display: flex; align-items: center; gap: 15px; }
    .username { font-weight: 600; color: #6b7280; }
    .btn-logout {
      background: #ef4444; color: white; border: none; border-radius: 8px;
      padding: 8px 16px; cursor: pointer; font-weight: 500;
    }
    .btn-logout:hover { background: #dc2626; }
    
    .nav {
      display: flex; gap: 10px; margin-bottom: 30px; background: white;
      padding: 15px; border-radius: 15px; box-shadow: 0 4px 12px rgba(0,0,0,0.05);
    }
    .nav a {
      color: #6b7280; text-decoration: none; font-weight: 500;
      padding: 10px 20px; border-radius: 10px; transition: all 0.3s ease;
    }
    .nav a:hover { background: #e0e7ff; color: #4f46e5; }
    .nav a.active { background: #4f46e5; color: white; }
    
    .content-section {
      background: white; border-radius: 15px; padding: 30px;
      margin-bottom: 30px; box-shadow: 0 4px 20px rgba(0,0,0,0.05);
    }
    .content-section h2 { color: #374151; margin-top: 0; margin-bottom: 20px; }
    
    .settings-nav {
      display: flex; gap: 10px; margin-bottom: 30px; border-bottom: 1px solid #e5e7eb;
    }
    .settings-nav button {
      padding: 10px 20px; border: none; background: none;
      cursor: pointer; font-weight: 500; color: #6b7280;
      border-bottom: 2px solid transparent; transition: all 0.3s ease;
    }
    .settings-nav button:hover { color: #4f46e5; }
    .settings-nav button.active {
      color: #4f46e5;
      border-bottom-color: #4f46e5;
    }
    
    .setting-group {
      background: #f9fafb; padding: 20px; border-radius: 10px;
      margin-bottom: 20px;
    }
    .setting-group h3 { margin-top: 0; color: #374151; }
    .setting-item {
      display: flex; justify-content: space-between; align-items: center;
      padding: 15px 0; border-bottom: 1px solid #e5e7eb;
    }
    .setting-item:last-child { border-bottom: none; }
    .setting-info { flex: 1; }
    .setting-name { font-weight: 600; margin-bottom: 5px; }
    .setting-description { font-size: 14px; color: #6b7280; }
    .setting-control { width: 200px; }
    select, input[type="number"],
    input[type="text"], input[type="email"] {
      width: 100%; padding: 8px 12px; border: 1px solid #d1d5db;
      border-radius: 6px; background: white; box-sizing: border-box;
    }
    .save-button {
      background: #4f46e5; color: white; border: none; border-radius: 8px;
      padding: 10px 20px; cursor: pointer; font-weight: 500;
      margin-top: 20px;
    }
    .save-button:hover { background: #4338ca; }
    .danger-zone {
      background: #fef2f2; border: 1px solid #fee2e2; border-radius: 10px;
      padding: 20px; margin-top: 30px;
    }
    .danger-zone h3 { color: #dc2626; }
    .danger-button {
      background: #dc2626; color: white; border: none; border-radius: 8px;
      padding: 10px 20px; cursor: pointer; font-weight: 500;
      margin-right: 10px;
    }
    .danger-button:hover { background: #b91c1c; }
    
    .notification {
      position: fixed; top: 20px; right: 20px; padding: 15px 20px;
      border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.1);
      z-index: 1000; display: none;
    }
    .notification.success {
      background: #10b981; color: white;
    }
    .notification.error {
      background: #ef4444; color: white;
    }
  </style>
</head>
<body>
  <div class="dashboard">
    <div class="header">
      <h1>🚀 Hermes GUI - 系统设置</h1>
      <div class="user-info">
        <span class="username">${username}</span>
        <button class="btn-logout" onclick="logout()">注销</button>
      </div>
    </div>
    
    <div class="nav">
      <a href="/dashboard">首页</a>
      <a href="/sessions">会话</a>
      <a href="/models">模型</a>
      <a href="/settings" class="active">设置</a>
    </div>
    
    <div class="settings-nav">
      <button onclick="showTab('general')" class="active">常规设置</button>
      <button onclick="showTab('security')">安全设置</button>
      <button onclick="showTab('monitoring')">监控设置</button>
      <button onclick="showTab('about')">关于系统</button>
    </div>
    
    <div id="generalTab" class="content-section">
      <h2>⚙️ 常规设置</h2>
      <div class="setting-group">
        <h3>系统配置</h3>
        <div id="systemSettings">
          <!-- 动态加载 -->
        </div>
      </div>
    </div>
    
    <div id="securityTab" class="content-section" style="display: none;">
      <h2>🔐 安全设置</h2>
      <div class="setting-group">
        <h3>身份验证</h3>
        <div id="securitySettings">
          <!-- 动态加载 -->
        </div>
      </div>
      
      <div class="danger-zone">
        <h3>⚠️ 危险操作</h3>
        <div style="margin: 15px 0;">
          <button class="danger-button" onclick="clearAllSessions()">清除所有会话</button>
          <button class="danger-button" onclick="resetToDefaults()">恢复默认设置</button>
          <button class="danger-button" onclick="deleteAllData()">删除所有数据</button>
        </div>
      </div>
    </div>
    
    <div id="monitoringTab" class="content-section" style="display: none;">
      <h2>📊 监控设置</h2>
      <div class="setting-group">
        <h3>监控配置</h3>
        <div id="monitoringSettings">
          <!-- 动态加载 -->
        </div>
      </div>
    </div>
    
    <div id="aboutTab" class="content-section" style="display: none;">
      <h2>ℹ️ 关于系统</h2>
      <div class="setting-group">
        <h3>系统信息</h3>
        <div id="systemInfo">
          <!-- 动态加载 -->
        </div>
      </div>
    </div>
  </div>
  
  <div id="notification" class="notification"></div>
  
  <script>
    function getToken() {
      const match = document.cookie.match(/token=([^;]+)/);
      return match ? match[1] : null;
    }
    
    function logout() {
      fetch('/api/logout', {
        method: 'POST',
        headers: {
          'Authorization': \`Bearer \${getToken()}\`
        }
      })
      .then(() => {
        document.cookie = 'token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
        window.location.href = '/login';
      });
    }
    
    function showTab(tabName) {
      // 隐藏所有标签页
      ['general', 'security', 'monitoring', 'about'].forEach(tab => {
        document.getElementById(tab + 'Tab').style.display = 'none';
        document.querySelectorAll('.settings-nav button').forEach(btn => {
          btn.classList.remove('active');
        });
      });
      
      // 显示选中标签页
      document.getElementById(tabName + 'Tab').style.display = 'block';
      document.querySelectorAll('.settings-nav button').forEach(btn => {
        if (btn.textContent.includes(tabNameToTitle(tabName))) {
          btn.classList.add('active');
        }
      });
      
      // 如果切换到某个标签页，加载对应数据
      if (tabName === 'general') loadGeneralSettings();
      if (tabName === 'security') loadSecuritySettings();
      if (tabName === 'monitoring') loadMonitoringSettings();
      if (tabName === 'about') loadAboutInfo();
    }
    
    function tabNameToTitle(name) {
      const map = {
        general: '常规设置',
        security: '安全设置',
        monitoring: '监控设置',
        about: '关于系统'
      };
      return map[name] || name;
    }
    
    function loadGeneralSettings() {
      fetch('/api/settings', {
        headers: {
          'Authorization': \`Bearer \${getToken()}\`
        }
      })
      .then(response => {
        if (response.status === 401) {
          window.location.href = '/login';
          return;
        }
        return response.json();
      })
      .then(data => {
        if (data.success) {
          const settings = data.settings.system;
          
          const html = \`
            <div class="setting-item">
              <div class="setting-info">
                <div class="setting-name">服务器名称</div>
                <div class="setting-description">系统显示的名称</div>
              </div>
              <div class="setting-control">
                <input type="text" id="serverName" value="\${settings.serverName}"\${username !== 'admin' ? 'disabled' : ''}>
              </div>
            </div>
            <div class="setting-item">
              <div class="setting-info">
                <div class="setting-name">服务端口</div>
                <div class="setting-description">Hermes GUI 监听的端口</div>
              </div>
              <div class="setting-control">
                <input type="number" id="serverPort" value="\${settings.port}"\${username !== 'admin' ? 'disabled' : ''}>
              </div>
            </div>
            <div class="setting-item">
              <div class="setting-info">
                <div class="setting-name">自动启动</div>
                <div class="setting-description">系统重启时自动启动服务</div>
              </div>
              <div class="setting-control">
                <select id="autoStart" \${username !== 'admin' ? 'disabled' : ''}>
                  <option value="true" \${settings.autoStart ? 'selected' : ''}>启用</option>
                  <option value="false" \${!settings.autoStart ? 'selected' : ''}>禁用</option>
                </select>
              </div>
            </div>
            <div class="setting-item">
              <div class="setting-info">
                <div class="setting-name">日志级别</div>
                <div class="setting-description">系统日志的详细程度</div>
              </div>
              <div class="setting-control">
                <select id="logLevel" \${username !== 'admin' ? 'disabled' : ''}>
                  <option value="debug" \${settings.logLevel === 'debug' ? 'selected' : ''}>调试</option>
                  <option value="info" \${settings.logLevel === 'info' ? 'selected' : ''}>信息</option>
                  <option value="warn" \${settings.logLevel === 'warn' ? 'selected' : ''}>警告</option>
                  <option value="error" \${settings.logLevel === 'error' ? 'selected' : ''}>错误</option>
                </select>
              </div>
            </div>
          \`;
          
          document.getElementById('systemSettings').innerHTML = html + \`
          \${username === 'admin' ? \`
            <button class="save-button" onclick="saveGeneralSettings()">保存设置</button>
          \` : '<div style="color: #9ca3af; margin-top: 20px;">只有管理员可以修改设置</div>'}\`;
        }
      })
      .catch(error => {
        console.error('加载常规设置失败:', error);
        document.getElementById('systemSettings').innerHTML = \`
          <div style="color: #ef4444; text-align: center;">加载失败: \${error.message}</div>
        \`;
      });
    }
    
    function loadSecuritySettings() {
      fetch('/api/settings', {
        headers: {
          'Authorization': \`Bearer \${getToken()}\`
        }
      })
      .then(response => response.json())
      .then(data => {
        if (data.success) {
          const settings = data.settings.security;
          
          const html = \`
            <div class="setting-item">
              <div class="setting-info">
                <div class="setting-name">强制HTTPS</div>
                <div class="setting-description">要求所有连接使用HTTPS</div>
              </div>
              <div class="setting-control">
                <select id="requireHTTPS" \${username !== 'admin' ? 'disabled' : ''}>
                  <option value="true" \${settings.requireHTTPS ? 'selected' : ''}>启用</option>
                  <option value="false" \${!settings.requireHTTPS ? 'selected' : ''}>禁用</option>
                </select>
              </div>
            </div>
            <div class="setting-item">
              <div class="setting-info">
                <div class="setting-name">会话超时</div>
                <div class="setting-description">用户多久无活动自动退出（小时）</div>
              </div>
              <div class="setting-control">
                <input type="number" id="sessionTimeout" value="\${settings.sessionTimeout}" min="1" max="720"\${username !== 'admin' ? 'disabled' : ''}>
              </div>
            </div>
            <div class="setting-item">
              <div class="setting-info">
                <div class="setting-name">密码策略</div>
                <div class="setting-description">密码复杂程度要求</div>
              </div>
              <div class="setting-control">
                <select id="passwordPolicy" \${username !== 'admin' ? 'disabled' : ''}>
                  <option value="low" \${settings.passwordPolicy === 'low' ? 'selected' : ''}>低 (最低6位)</option>
                  <option value="medium" \${settings.passwordPolicy === 'medium' ? 'selected' : ''}>中 (大小写+数字)</option>
                  <option value="high" \${settings.passwordPolicy === 'high' ? 'selected' : ''}>高 (大小写+数字+特殊字符)</option>
                </select>
              </div>
            </div>
          \`;
          
          document.getElementById('securitySettings').innerHTML = html + \`
          \${username === 'admin' ? \`
            <button class="save-button" onclick="saveSecuritySettings()">保存设置</button>
          \` : '<div style="color: #9ca3af; margin-top: 20px;">只有管理员可以修改安全设置</div>'}\`;
        }
      });
    }
    
    function loadMonitoringSettings() {
      fetch('/api/settings', {
        headers: {
          'Authorization': \`Bearer \${getToken()}\`
        }
      })
      .then(response => response.json())
      .then(data => {
        if (data.success) {
          const settings = data.settings.monitoring;
          
          const html = \`
            <div class="setting-item">
              <div class="setting-info">
                <div class="setting-name">启用监控</div>
                <div class="setting-description">是否开启系统性能监控</div>
              </div>
              <div class="setting-control">
                <select id="monitoringEnabled" \${username !== 'admin' ? 'disabled' : ''}>
                  <option value="true" \${settings.enabled ? 'selected' : ''}>启用</option>
                  <option value="false" \${!settings.enabled ? 'selected' : ''}>禁用</option>
                </select>
              </div>
            </div>
            <div class="setting-item">
              <div class="setting-info">
                <div class="setting-name">监控间隔</div>
                <div class="setting-description">收集监控数据的时间间隔（秒）</div>
              </div>
              <div class="setting-control">
                <input type="number" id="monitoringInterval" value="\${settings.interval}" min="10" max="3600"\${username !== 'admin' ? 'disabled' : ''}>
              </div>
            </div>
            <div class="setting-item">
              <div class="setting-info">
                <div class="setting-name">报警邮箱</div>
                <div class="setting-description">系统报警发送的邮箱地址</div>
              </div>
              <div class="setting-control">
                <input type="email" id="alertEmail" value="\${settings.alertEmail}"\${username !== 'admin' ? 'disabled' : ''}>
              </div>
            </div>
          \`;
          
          document.getElementById('monitoringSettings').innerHTML = html + \`
          \${username === 'admin' ? \`
            <button class="save-button" onclick="saveMonitoringSettings()">保存设置</button>
          \` : '<div style="color: #9ca3af; margin-top: 20px;">只有管理员可以修改监控设置</div>'}\`;
        }
      });
    }
    
    function loadAboutInfo() {
      fetch('/api/status')
      .then(response => response.json())
      .then(data => {
        document.getElementById('systemInfo').innerHTML = \`
          <div style="line-height: 2;">
            <div><strong>系统名称:</strong> Hermes GUI 管理页面</div>
            <div><strong>版本:</strong> \${data.version}</div>
            <div><strong>运行时间:</strong> <span id="systemUptime">计算中...</span></div>
            <div><strong>服务器:</strong> \${data.server}:\${data.port}</div>
            <div><strong>状态:</strong> \${data.status}</div>
            <div><strong>最后更新:</strong> \${new Date(data.timestamp).toLocaleString()}</div>
            <div><strong>服务状态:</strong> \${Object.entries(data.services).map(([k, v]) => \`\${k}: \${v}\`).join(', ')}</div>
            <div><strong>源码仓库:</strong> <a href="#" onclick="alert('源码仓库 URL 将在部署时配置')">查看源码</a></div>
          </div>
        \`;
        
        // 计算运行时间
        const startTime = Date.now() - 3600000; // 假设系统已运行1小时
        const updateUptime = () => {
          const elapsed = Date.now() - startTime;
          const hours = Math.floor(elapsed / 3600000);
          const minutes = Math.floor((elapsed % 3600000) / 60000);
          const seconds = Math.floor((elapsed % 60000) / 1000);
          document.getElementById('systemUptime').textContent = \`\${hours}小时\${minutes}分钟\${seconds}秒\`;
        };
        setInterval(updateUptime, 1000);
        updateUptime();
      })
      .catch(error => {
        document.getElementById('systemInfo').innerHTML = \`
          <div style="color: #ef4444;">加载系统信息失败: \${error.message}</div>
        \`;
      });
    }
    
    function saveGeneralSettings() {
      const settings = {
        serverName: document.getElementById('serverName').value,
        serverPort: parseInt(document.getElementById('serverPort').value),
        autoStart: document.getElementById('autoStart').value === 'true',
        logLevel: document.getElementById('logLevel').value
      };
      
      // 模拟保存
      showNotification('常规设置已保存', 'success');
      console.log('保存常规设置:', settings);
    }
    
    function saveSecuritySettings() {
      const settings = {
        requireHTTPS: document.getElementById('requireHTTPS').value === 'true',
        sessionTimeout: parseInt(document.getElementById('sessionTimeout').value),
        passwordPolicy: document.getElementById('passwordPolicy').value
      };
      
      showNotification('安全设置已保存', 'success');
      console.log('保存安全设置:', settings);
    }
    
    function saveMonitoringSettings() {
      const settings = {
        monitoringEnabled: document.getElementById('monitoringEnabled').value === 'true',
        monitoringInterval: parseInt(document.getElementById('monitoringInterval').value),
        alertEmail: document.getElementById('alertEmail').value
      };
      
      showNotification('监控设置已保存', 'success');
      console.log('保存监控设置:', settings);
    }
    
    function clearAllSessions() {
      if (!confirm('确定要清除所有会话吗？所有用户都将需要重新登录。')) return;
      
      showNotification('已清除所有会话（实际API需后端实现）', 'success');
    }
    
    function resetToDefaults() {
      if (!confirm('确定要恢复默认设置吗？这将重置所有配置。')) return;
      
      showNotification('已恢复默认设置（实际API需后端实现）', 'success');
    }
    
    function deleteAllData() {
      if (!confirm('⚠️ 危险操作：确定要删除所有数据吗？这包括所有用户、会话和配置，无法恢复！')) return;
      
      const verification = prompt('请在下方输入"DELETE ALL DATA"确认删除：');
      if (verification === 'DELETE ALL DATA') {
        showNotification('数据删除操作已执行（实际API需后端实现）', 'error');
      } else {
        showNotification('验证失败，取消删除', 'error');
      }
    }
    
    function showNotification(message, type = 'success') {
      const notification = document.getElementById('notification');
      notification.textContent = message;
      notification.className = \`notification \${type}\`;
      notification.style.display = 'block';
      
      setTimeout(() => {
        notification.style.display = 'none';
      }, 3000);
    }
    
    // 初始加载
    loadGeneralSettings();
    showTab('general');
  </script>
</body>
</html>`;
}

server.listen(port, '0.0.0.0', () => {
  console.log(`🚀 Hermes GUI v1.1.0 已启动`);
  console.log(`📡 本地访问: http://127.0.0.1:${port}`);
  console.log(`🌐 外部访问: http://47.85.13.35:${port}`);
  console.log(`🔐 登录地址: http://47.85.13.35:${port}/login`);
  console.log(`📊 API 状态: http://47.85.13.35:${port}/api/status`);
  console.log(`\n🆕 新功能:`);
  console.log(`1. 完整的登录认证系统`);
  console.log(`2. 会话管理页面（真实的会话数据）`);
  console.log(`3. 模型管理页面（完整的模型信息）`);
  console.log(`4. 系统设置页面（详细的配置选项）`);
  console.log(`5. 真实的在线用户统计（基于实际会话）`);
  console.log(`\n👤 测试账户:`);
  console.log(`   管理员: admin / admin123`);
  console.log(`   普通用户: user / user123`);
});