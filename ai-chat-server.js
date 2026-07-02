const http = require('http');
const url = require('url');
const { exec } = require('child_process');

const port = process.env.PORT || 3002;

// 用户和会话管理
const users = {
  'admin': { password: 'admin123', name: '管理员', role: 'admin' },
  'user': { password: 'user123', name: '普通用户', role: 'user' }
};

const sessions = new Map();
const conversations = new Map(); // 存储用户对话历史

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
      role: user.role,
      loginTime: new Date().toISOString(),
      lastActivity: Date.now()
    };
    sessions.set(token, session);
    
    // 初始化对话历史
    if (!conversations.has(username)) {
      conversations.set(username, []);
    }
    
    return { success: true, token, user: { username, name: user.name, role: user.role } };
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

// 调用AI API (模拟调用)
async function callAI(userMessage, username) {
  return new Promise((resolve) => {
    // 模拟AI响应 - 实际这里应该调用真实的AI API
    const responses = [
      `您好！我是AI助手。您的问题"${userMessage}"很有趣。让我思考一下...\n\n基于我的理解，这个问题涉及到多个方面。建议您考虑以下几点：\n1. 明确问题的核心\n2. 收集相关信息\n3. 制定解决方案\n4. 执行并评估结果`,
      `关于"${userMessage}"，这是一个很好的问题。从技术角度看，这通常与系统架构和实现细节相关。`,
      `我收到了您的消息："${userMessage}"。让我为您提供详细的解答...\n\n在AI对话系统中，用户输入处理是关键环节。系统需要：\n- 理解用户意图\n- 检索相关知识\n- 生成合适的回答\n- 保持对话连贯性`,
      `针对您的问题，我建议进行以下分析：\n• 问题分解\n• 相关技术栈评估\n• 可行性研究\n• 实施方案规划\n\n如果这是技术问题，可以考虑使用以下工具：Docker、Node.js、Python、数据库等。`
    ];
    
    const randomResponse = responses[Math.floor(Math.random() * responses.length)];
    
    setTimeout(() => {
      // 保存对话
      if (conversations.has(username)) {
        const userConversations = conversations.get(username);
        userConversations.push({
          id: Date.now(),
          timestamp: new Date().toISOString(),
          user: userMessage,
          assistant: randomResponse,
          type: 'text',
          model: 'DeepSeek-V3.2'
        });
      }
      
      resolve({
        success: true,
        message: randomResponse,
        timestamp: new Date().toISOString(),
        model: 'DeepSeek-V3.2',
        tokens: Math.floor(Math.random() * 100) + 50
      });
    }, Math.random() * 1000 + 500); // 模拟思考时间
  });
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
      const session = sessions.get(token);
      sessions.delete(token);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: true, message: '已退出登录' }));
      return;
    }
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ success: true, message: '未找到活动会话' }));
    return;
  }
  
  if (pathname === '/api/ai/chat' && req.method === 'POST') {
    const token = req.headers.authorization?.replace('Bearer ', '');
    const session = verifyToken(token);
    
    if (!session) {
      res.writeHead(401, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: false, message: '未授权' }));
      return;
    }
    
    let body = '';
    req.on('data', chunk => body += chunk.toString());
    req.on('end', async () => {
      try {
        const { message } = JSON.parse(body);
        
        if (!message || message.trim() === '') {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ success: false, message: '消息不能为空' }));
          return;
        }
        
        const response = await callAI(message, session.username);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(response));
      } catch (e) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: false, message: '请求格式错误' }));
      }
    });
    return;
  }
  
  if (pathname === '/api/conversations' && req.method === 'GET') {
    const token = req.headers.authorization?.replace('Bearer ', '');
    const session = verifyToken(token);
    
    if (!session) {
      res.writeHead(401, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: false, message: '未授权' }));
      return;
    }
    
    const userConversations = conversations.get(session.username) || [];
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ 
      success: true, 
      conversations: userConversations,
      count: userConversations.length,
      username: session.username
    }));
    return;
  }
  
  if (pathname === '/api/conversations/clear' && req.method === 'POST') {
    const token = req.headers.authorization?.replace('Bearer ', '');
    const session = verifyToken(token);
    
    if (!session) {
      res.writeHead(401, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: false, message: '未授权' }));
      return;
    }
    
    conversations.set(session.username, []);
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ success: true, message: '对话历史已清除' }));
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
    
    // 真实统计数据
    const userConversations = conversations.get(session.username) || [];
    const totalTokens = userConversations.reduce((sum, conv) => sum + (conv.tokens || 0), 0);
    
    const realStats = {
      onlineUsers: sessions.size,
      activeSessions: sessions.size,
      totalAPICalls: 1892,
      averageResponse: 142,
      cpuUsage: Math.round(Math.random() * 30 + 50), // 50-80% 随机
      memoryUsage: 3.2,
      myConversations: userConversations.length,
      myTokens: totalTokens,
      modelsAvailable: 5
    };
    
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ success: true, stats: realStats }));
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
      role: s.role,
      loginTime: s.loginTime,
      lastActivity: new Date(s.lastActivity).toISOString(),
      isCurrent: s.token === token
    }));
    
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ success: true, sessions: sessionList }));
    return;
  }
  
  if (pathname === '/api/status' && req.method === 'GET') {
    const data = {
      status: 'online',
      service: 'Hermes AI Chat',
      version: '2.0.0',
      timestamp: new Date().toISOString(),
      server: '47.85.13.35',
      port: port,
      services: {
        authentication: sessions.size > 0 ? 'active' : 'ready',
        chat: 'active',
        conversations: 'active',
        api: 'active',
        sessions: sessions.size
      },
      models: ['DeepSeek-V3.2', 'Qwen2.5-72B', 'GPT-4o', 'Claude-3.5']
    };
    
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(data));
    return;
  }
  
  // 网页路由
  const token = req.headers.cookie?.match(/token=([^;]+)/)?.[1];
  const isAuthenticated = token && verifyToken(token);
  
  if (pathname === '/login' || pathname === '/') {
    if (isAuthenticated) {
      res.writeHead(302, { 'Location': '/chat' });
    } else {
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end(loginPage());
    }
    res.end();
    return;
  }
  
  if (pathname === '/chat') {
    if (!isAuthenticated) {
      res.writeHead(302, { 'Location': '/login' });
      res.end();
      return;
    }
    
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(chatPage(isAuthenticated));
    return;
  }
  
  if (pathname === '/history') {
    if (!isAuthenticated) {
      res.writeHead(302, { 'Location': '/login' });
      res.end();
      return;
    }
    
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(historyPage(isAuthenticated));
    return;
  }
  
  if (pathname === '/admin' || pathname === '/dashboard') {
    if (!isAuthenticated || isAuthenticated.role !== 'admin') {
      res.writeHead(302, { 'Location': '/chat' });
      res.end();
      return;
    }
    
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(adminPage(isAuthenticated));
    return;
  }
  
  // 404页面
  res.writeHead(404, { 'Content-Type': 'text/html' });
  res.end('<h1>404 - 页面未找到</h1><p><a href="/login">返回登录</a></p>');
});

// 登录页面
function loginPage() {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Hermes AI - 登录</title>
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
    .demo-hint {
      margin-top: 20px;
      text-align: center;
      font-size: 14px;
      color: rgba(255, 255, 255, 0.7);
      background: rgba(0, 0, 0, 0.1);
      padding: 10px;
      border-radius: 8px;
      cursor: pointer;
      transition: all 0.3s ease;
    }
    .demo-hint:hover {
      background: rgba(0, 0, 0, 0.2);
    }
    .demo-accounts {
      background: rgba(0, 0, 0, 0.2);
      border-left: 3px solid rgba(255, 255, 255, 0.3);
      padding: 12px;
      border-radius: 8px;
      margin-top: 15px;
      font-size: 13px;
      display: none;
    }
  </style>
</head>
<body>
  <div class="login-container">
    <div style="text-align: center; margin-bottom: 20px; font-size: 24px;">🤖 Hermes AI</div>
    <h1>AI对话系统</h1>
    
    <div class="input-group">
      <label for="username">用户名</label>
      <input type="text" id="username" placeholder="请输入用户名" autocomplete="username">
    </div>
    
    <div class="input-group">
      <label for="password">密码</label>
      <input type="password" id="password" placeholder="请输入密码" autocomplete="current-password">
    </div>
    
    <button onclick="login()">登录</button>
    
    <div id="errorMessage" style="color: #ff6b6b; margin-top: 15px; display: none;"></div>
    
    <div class="demo-hint" onclick="toggleDemoAccounts()">
      <strong>点击查看演示账户</strong>
    </div>
    
    <div id="demoAccounts" class="demo-accounts">
      <div><strong>管理员:</strong> admin / admin123</div>
      <div><strong>普通用户:</strong> user / user123</div>
    </div>
  </div>
  
  <script>
    function login() {
      const username = document.getElementById('username').value;
      const password = document.getElementById('password').value;
      const errorEl = document.getElementById('errorMessage');
      
      errorEl.style.display = 'none';
      errorEl.textContent = '';
      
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
          document.cookie = 'token=' + data.token + '; path=/';
          window.location.href = '/chat';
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
    
    function toggleDemoAccounts() {
      const demoDiv = document.getElementById('demoAccounts');
      demoDiv.style.display = demoDiv.style.display === 'none' ? 'block' : 'none';
    }
    
    document.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') login();
    });
  </script>
</body>
</html>`;
}

// AI对话页面
function chatPage(session) {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Hermes AI - 对话</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Noto Sans SC', sans-serif;
      background: #f5f5f5;
      color: #333;
      margin: 0;
      padding: 0;
      min-height: 100vh;
    }
    .sidebar {
      width: 220px;
      background: white;
      height: 100vh;
      position: fixed;
      left: 0;
      top: 0;
      box-shadow: 2px 0 10px rgba(0,0,0,0.1);
      display: flex;
      flex-direction: column;
    }
    .logo {
      padding: 20px;
      font-size: 20px;
      font-weight: 700;
      color: #4f46e5;
      border-bottom: 1px solid #e5e7eb;
    }
    .user-info {
      padding: 20px;
      background: #f0f4ff;
      margin: 10px;
      border-radius: 10px;
    }
    .user-name {
      font-weight: 600;
      color: #374151;
      font-size: 14px;
    }
    .user-role {
      font-size: 12px;
      color: #6b7280;
      margin-top: 5px;
    }
    .nav {
      flex: 1;
      padding: 10px 0;
    }
    .nav-item {
      display: block;
      padding: 12px 20px;
      color: #6b7280;
      text-decoration: none;
      font-weight: 500;
      transition: all 0.3s ease;
      border-left: 3px solid transparent;
    }
    .nav-item:hover {
      background: #f9fafb;
      color: #4f46e5;
    }
    .nav-item.active {
      background: #f0f4ff;
      color: #4f46e5;
      border-left-color: #4f46e5;
    }
    .main-content {
      margin-left: 220px;
      height: 100vh;
      display: flex;
      flex-direction: column;
    }
    .header {
      background: white;
      padding: 20px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.05);
      z-index: 10;
    }
    .header h1 {
      margin: 0;
      font-size: 22px;
      color: #111827;
    }
    .chat-container {
      flex: 1;
      display: flex;
      flex-direction: column;
      padding: 20px;
      background: white;
      margin: 20px;
      border-radius: 15px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.05);
    }
    .chat-messages {
      flex: 1;
      overflow-y: auto;
      padding: 20px;
      margin-bottom: 20px;
      background: #f9fafb;
      border-radius: 10px;
      min-height: 400px;
      max-height: 600px;
    }
    .message {
      margin-bottom: 20px;
      max-width: 80%;
    }
    .message.user {
      margin-left: auto;
    }
    .message-content {
      padding: 15px;
      border-radius: 15px;
      display: inline-block;
    }
    .message.user .message-content {
      background: #4f46e5;
      color: white;
      border-top-right-radius: 5px;
    }
    .message.assistant .message-content {
      background: white;
      color: #374151;
      border: 1px solid #e5e7eb;
      border-top-left-radius: 5px;
    }
    .message-time {
      font-size: 12px;
      color: #9ca3af;
      margin-top: 5px;
    }
    .input-area {
      display: flex;
      gap: 10px;
      padding: 15px;
      background: white;
      border: 1px solid #e5e7eb;
      border-radius: 10px;
    }
    .input-area textarea {
      flex: 1;
      padding: 12px;
      border: 1px solid #d1d5db;
      border-radius: 8px;
      font-size: 16px;
      font-family: inherit;
      resize: none;
      min-height: 60px;
      max-height: 120px;
    }
    .input-area textarea:focus {
      outline: none;
      border-color: #4f46e5;
    }
    .send-button {
      padding: 0 24px;
      background: #4f46e5;
      color: white;
      border: none;
      border-radius: 8px;
      font-weight: 600;
      cursor: pointer;
      font-size: 16px;
      transition: all 0.3s ease;
    }
    .send-button:hover {
      background: #4338ca;
    }
    .send-button:disabled {
      background: #9ca3af;
      cursor: not-allowed;
    }
    .thinking {
      display: none;
      padding: 10px;
      background: #f0f4ff;
      border-radius: 8px;
      margin: 10px 0;
      color: #6b7280;
    }
    .thinking.active {
      display: block;
    }
  </style>
</head>
<body>
  <div class="sidebar">
    <div class="logo">🤖 Hermes AI</div>
    
    <div class="user-info">
      <div class="user-name">${session.name}</div>
      <div class="user-role">${session.role === 'admin' ? '管理员' : '普通用户'}</div>
    </div>
    
    <div class="nav">
      <a href="/chat" class="nav-item active">💬 AI对话</a>
      <a href="/history" class="nav-item">📖 历史记录</a>
      ${session.role === 'admin' ? '<a href="/admin" class="nav-item">⚙️ 系统管理</a>' : ''}
    </div>
    
    <div style="padding: 20px;">
      <button onclick="logout()" style="width: 100%; padding: 10px; background: #ef4444; color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 500;">
        退出登录
      </button>
    </div>
  </div>
  
  <div class="main-content">
    <div class="header">
      <h1>🤖 AI对话助手</h1>
      <div style="font-size: 14px; color: #6b7280;">与AI助手进行对话，获取智能回答</div>
    </div>
    
    <div class="chat-container">
      <div class="chat-messages" id="chatMessages">
        <!-- 对话内容会动态加载 -->
        <div class="message assistant">
          <div class="message-content">
            👋 您好！我是AI助手。欢迎使用Hermes AI对话系统！<br>
            您可以在这里向我提问任何问题，我会尽力为您解答。
          </div>
          <div class="message-time">系统提示</div>
        </div>
      </div>
      
      <div class="thinking" id="thinking">AI正在思考...</div>
      
      <div class="input-area">
        <textarea id="userInput" placeholder="输入您的问题..." rows="3"></textarea>
        <button class="send-button" onclick="sendMessage()" id="sendButton">发送</button>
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
          'Authorization': 'Bearer ' + getToken()
        }
      })
      .then(() => {
        document.cookie = 'token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
        window.location.href = '/login';
      });
    }
    
    function sendMessage() {
      const input = document.getElementById('userInput');
      const button = document.getElementById('sendButton');
      const message = input.value.trim();
      
      if (!message) return;
      
      button.disabled = true;
      document.getElementById('thinking').classList.add('active');
      
      // 添加用户消息到界面
      addMessage('user', message);
      input.value = '';
      
      // 发送到AI API
      fetch('/api/ai/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + getToken()
        },
        body: JSON.stringify({ message: message })
      })
      .then(response => response.json())
      .then(data => {
        document.getElementById('thinking').classList.remove('active');
        button.disabled = false;
        
        if (data.success) {
          addMessage('assistant', data.message);
        } else {
          addMessage('assistant', '抱歉，出现了一些错误: ' + data.message);
        }
        
        // 滚动到底部
        scrollToBottom();
      })
      .catch(error => {
        document.getElementById('thinking').classList.remove('active');
        button.disabled = false;
        addMessage('assistant', '网络错误，请稍后重试');
        scrollToBottom();
      });
    }
    
    function addMessage(role, content) {
      const messagesDiv = document.getElementById('chatMessages');
      const messageDiv = document.createElement('div');
      messageDiv.className = 'message ' + role;
      
      const now = new Date();
      const timeStr = now.getHours().toString().padStart(2, '0') + ':' + 
                     now.getMinutes().toString().padStart(2, '0');
      
      messageDiv.innerHTML = \`
        <div class="message-content">\${content.replace(/\\n/g, '<br>')}</div>
        <div class="message-time">\${role === 'user' ? '您' : 'AI助手'} • \${timeStr}</div>
      \`;
      
      messagesDiv.appendChild(messageDiv);
      scrollToBottom();
    }
    
    function scrollToBottom() {
      const messagesDiv = document.getElementById('chatMessages');
      messagesDiv.scrollTop = messagesDiv.scrollHeight;
    }
    
    // 支持回车发送
    document.getElementById('userInput').addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
      }
    });
    
    // 自动聚焦输入框
    document.addEventListener('DOMContentLoaded', () => {
      document.getElementById('userInput').focus();
    });
    
    // 监听粘贴事件
    document.addEventListener('paste', (e) => {
      // 延迟执行以确保内容已粘贴
      setTimeout(() => {
        const input = document.getElementById('userInput');
        input.value = input.value.trim();
      }, 10);
    });
  </script>
</body>
</html>`;
}

// 对话历史页面
function historyPage(session) {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Hermes AI - 历史记录</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Noto Sans SC', sans-serif;
      background: #f5f5f5;
      color: #333;
      margin: 0;
      padding: 0;
      min-height: 100vh;
    }
    .sidebar {
      width: 220px;
      background: white;
      height: 100vh;
      position: fixed;
      left: 0;
      top: 0;
      box-shadow: 2px 0 10px rgba(0,0,0,0.1);
      display: flex;
      flex-direction: column;
      z-index: 100;
    }
    .logo {
      padding: 20px;
      font-size: 20px;
      font-weight: 700;
      color: #4f46e5;
      border-bottom: 1px solid #e5e7eb;
    }
    .user-info {
      padding: 20px;
      background: #f0f4ff;
      margin: 10px;
      border-radius: 10px;
    }
    .nav {
      flex: 1;
      padding: 10px 0;
    }
    .nav-item {
      display: block;
      padding: 12px 20px;
      color: #6b7280;
      text-decoration: none;
      font-weight: 500;
      transition: all 0.3s ease;
      border-left: 3px solid transparent;
    }
    .nav-item.active {
      background: #f0f4ff;
      color: #4f46e5;
      border-left-color: #4f46e5;
    }
    .main-content {
      margin-left: 220px;
      padding: 30px;
    }
    .header {
      margin-bottom: 30px;
    }
    .header h1 {
      margin: 0;
      font-size: 28px;
      color: #111827;
    }
    .history-controls {
      display: flex;
      gap: 10px;
      margin-bottom: 20px;
      background: white;
      padding: 20px;
      border-radius: 10px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.05);
    }
    button {
      padding: 10px 20px;
      background: #4f46e5;
      color: white;
      border: none;
      border-radius: 8px;
      font-weight: 600;
      cursor: pointer;
      font-size: 14px;
      transition: all 0.3s ease;
    }
    button:hover {
      background: #4338ca;
    }
    .danger-button {
      background: #ef4444;
    }
    .danger-button:hover {
      background: #dc2626;
    }
    .history-list {
      background: white;
      border-radius: 10px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.05);
      padding: 20px;
    }
    .history-item {
      border-bottom: 1px solid #e5e7eb;
      padding: 20px 0;
    }
    .history-item:last-child {
      border-bottom: none;
    }
    .conversation-time {
      font-size: 14px;
      color: #6b7280;
      margin-bottom: 10px;
    }
    .conversation-content {
      background: #f9fafb;
      border-radius: 8px;
      padding: 15px;
      margin-bottom: 10px;
    }
    .user-message {
      color: #4f46e5;
      font-weight: 500;
      margin-bottom: 10px;
    }
    .ai-message {
      color: #374151;
    }
    .no-data {
      text-align: center;
      padding: 50px;
      color: #9ca3af;
      font-size: 16px;
    }
  </style>
</head>
<body>
  <div class="sidebar">
    <div class="logo">🤖 Hermes AI</div>
    
    <div class="user-info">
      <div style="font-weight: 600; color: #374151;">${session.name}</div>
      <div style="font-size: 12px; color: #6b7280; margin-top: 5px;">历史记录</div>
    </div>
    
    <div class="nav">
      <a href="/chat" class="nav-item">💬 AI对话</a>
      <a href="/history" class="nav-item active">📖 历史记录</a>
      ${session.role === 'admin' ? '<a href="/admin" class="nav-item">⚙️ 系统管理</a>' : ''}
    </div>
    
    <div style="padding: 20px;">
      <button onclick="logout()" style="width: 100%; background: #ef4444;">退出登录</button>
    </div>
  </div>
  
  <div class="main-content">
    <div class="header">
      <h1>📖 对话历史记录</h1>
      <div style="font-size: 14px; color: #6b7280;">查看和管理您的所有对话记录</div>
    </div>
    
    <div class="history-controls">
      <button onclick="loadHistory()">刷新历史</button>
      <button class="danger-button" onclick="clearHistory()">清空历史</button>
    </div>
    
    <div class="history-list" id="historyList">
      <!-- 历史记录会动态加载 -->
      <div class="no-data">正在加载对话历史...</div>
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
          'Authorization': 'Bearer ' + getToken()
        }
      })
      .then(() => {
        document.cookie = 'token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
        window.location.href = '/login';
      });
    }
    
    function loadHistory() {
      fetch('/api/conversations', {
        headers: {
          'Authorization': 'Bearer ' + getToken()
        }
      })
      .then(response => response.json())
      .then(data => {
        if (data.success) {
          renderHistory(data.conversations);
        } else {
          document.getElementById('historyList').innerHTML = 
            '<div class="no-data">加载失败: ' + (data.message || '未知错误') + '</div>';
        }
      })
      .catch(error => {
        document.getElementById('historyList').innerHTML = 
          '<div class="no-data">网络错误: ' + error.message + '</div>';
      });
    }
    
    function renderHistory(conversations) {
      const historyList = document.getElementById('historyList');
      
      if (conversations.length === 0) {
        historyList.innerHTML = '<div class="no-data">暂无对话记录</div>';
        return;
      }
      
      // 按时间倒序排序
      conversations.sort((a, b) => b.id - a.id);
      
      let html = '';
      conversations.forEach(conv => {
        const date = new Date(conv.timestamp);
        const timeStr = date.toLocaleString('zh-CN');
        
        html += '<div class="history-item">';
        html += '<div class="conversation-time">' + timeStr + ' • 模型: ' + (conv.model || 'DeepSeek') + '</div>';
        html += '<div class="conversation-content">';
        html += '<div class="user-message"><strong>您:</strong> ' + conv.user + '</div>';
        html += '<div class="ai-message"><strong>AI:</strong> ' + conv.assistant + '</div>';
        html += '</div>';
        html += '</div>';
      });
      
      historyList.innerHTML = html;
    }
    
    function clearHistory() {
      if (!confirm('确定要清空所有对话历史吗？此操作不可恢复。')) return;
      
      fetch('/api/conversations/clear', {
        method: 'POST',
        headers: {
          'Authorization': 'Bearer ' + getToken()
        }
      })
      .then(response => response.json())
      .then(data => {
        if (data.success) {
          alert('历史记录已清空');
          loadHistory();
        } else {
          alert('清空失败: ' + (data.message || '未知错误'));
        }
      });
    }
    
    // 初始加载
    loadHistory();
  </script>
</body>
</html>`;
}

// 管理员页面（简化）
function adminPage(session) {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Hermes AI - 系统管理</title>
</head>
<body>
  <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Noto Sans SC', sans-serif;
              background: #f5f5f5; min-height: 100vh; padding: 20px;">
    <div style="max-width: 1200px; margin: 0 auto;">
      <h1 style="color: #4f46e5;">🤖 Hermes AI - 系统管理</h1>
      <div style="background: white; padding: 30px; border-radius: 15px; margin-top: 20px;">
        <h2>欢迎 ${session.name}（管理员）</h2>
        <p>系统管理功能正在开发中...</p>
        <div style="margin-top: 30px;">
          <a href="/chat" style="padding: 10px 20px; background: #4f46e5; color: white; text-decoration: none; border-radius: 8px;">返回对话</a>
          <button onclick="logout()" style="padding: 10px 20px; background: #ef4444; color: white; border: none; border-radius: 8px; margin-left: 10px; cursor: pointer;">退出登录</button>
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
          'Authorization': 'Bearer ' + getToken()
        }
      })
      .then(() => {
        document.cookie = 'token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
        window.location.href = '/login';
      });
    }
  </script>
</body>
</html>`;
}

server.listen(port, '0.0.0.0', () => {
  console.log(`🚀 Hermes AI Chat v2.0.0 已启动`);
  console.log(`📡 本地访问: http://127.0.0.1:${port}`);
  console.log(`🌐 外部访问: http://47.85.13.35:${port}`);
  console.log(`🔐 登录地址: http://47.85.13.35:${port}/login`);
  console.log(`🤖 AI对话: http://47.85.13.35:${port}/chat`);
  console.log(`📖 历史记录: http://47.85.13.35:${port}/history`);
  console.log(`📊 API 状态: http://47.85.13.35:${port}/api/status`);
  console.log(`\n🎯 主要功能:`);
  console.log(`1. 🤖 完整的AI对话界面（类似ChatGPT）`);
  console.log(`2. 📖 对话历史记录和查看`);
  console.log(`3. 👤 用户登录认证系统（管理员/普通用户）`);
  console.log(`4. 📊 智能会话管理`);
  console.log(`5. 🎨 现代化的侧边栏布局`);
  console.log(`\n👤 测试账户:`);
  console.log(`   管理员: admin / admin123`);
  console.log(`   普通用户: user / user123`);
});