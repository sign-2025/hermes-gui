# Hermes GUI 部署指南 - 端口 3001

## 🎯 目标
在服务器 `47.85.13.35` 上部署 Hermes GUI，与现有的 dbubu.com 共存。

## 📊 当前服务器状态
- dbubu.com 运行在: `http://47.85.13.35:3000`
- dbubu.com 通过 Nginx 代理: `http://47.85.13.35` (端口 80)
- Hermes GUI 目标端口: **3001**

## 🚀 部署步骤

### 方法1: 简单 SSH 部署
```bash
# 1. 连接到服务器
ssh admin@47.85.13.35

# 2. 下载并运行安装脚本
curl -L https://raw.githubusercontent.com/your-org/hermes-gui/main/server-install-3001.sh | bash

# 3. 如果脚本无法直接运行，手动创建目录
mkdir -p ~/hermes-gui
cd ~/hermes-gui
# 然后复制或创建文件...
```

### 方法2: 手动部署
```bash
# 1. 在服务器上创建项目目录
ssh admin@47.85.13.35 "mkdir -p ~/hermes-gui && cd ~/hermes-gui"

# 2. 创建 package.json (见下文完整内容)
# 3. 创建 app/page.tsx (登录页面)
# 4. 创建 app/dashboard/page.tsx (仪表板)
# 5. 创建 next.config.js (配置端口3001)
# 6. 安装和启动
npm install
npm run build
PORT=3001 npm start
```

### 方法3: PM2 持久化部署
```bash
# 安装 PM2 (如果未安装)
npm install -g pm2

# 启动 Hermes GUI
pm2 start npm --name "hermes-gui" -- start -- --port 3001

# 保存配置
pm2 save
pm2 startup

# 查看状态
pm2 status
pm2 logs hermes-gui
```

## 🔧 重要配置

### next.config.js (关键配置)
```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  env: {
    PORT: '3001',  // 指定端口 3001
    DEFAULT_ADMIN_USER: 'admin',
    DEFAULT_ADMIN_PASSWORD: 'admin123',
    HERMES_PATH: '/home/admin/.hermes',
    GUI_VERSION: '1.0.0'
  }
}
```

### 启动命令
```bash
# 明确指定端口
PORT=3001 HOST=0.0.0.0 npm start

# 或使用 PM2
pm2 start npm --name "hermes-gui-3001" -- start -- --port 3001
```

## 📡 访问地址
成功部署后，可以通过以下地址访问：

- **登录页面**: `http://47.85.13.35:3001`
- **仪表板**: `http://47.85.13.35:3001/dashboard`
- **默认凭据**: `admin` / `admin123`

## 🔍 验证部署
```bash
# 检查服务是否运行
curl -f http://47.85.13.35:3001

# 检查端口占用
netstat -tlnp | grep :3001

# 检查进程
ps aux | grep -E "next.*3001|node.*hermes"
```

## 🛠️ 与 dbubu.com 共存配置
由于 dbubu.com 使用端口 3000，Herems GUI 使用端口 3001，互不冲突。

### 防火墙配置 (如果需要开放端口)
```bash
sudo ufw allow 3001/tcp
sudo ufw reload
```

### Nginx 反向代理配置 (可选)
如果想要通过标准端口80访问，可以在 Nginx 中添加：
```nginx
# /etc/nginx/sites-available/hermes-gui
server {
    listen 80;
    server_name hermes.47.85.13.35;  # 或使用子路径
    
    location / {
        proxy_pass http://127.0.0.1:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

## ⚠️ 安全提醒
1. **修改默认密码**：生产环境务必修改 admin/admin123
2. **防火墙配置**：只允许必要的IP访问端口3001
3. **HTTPS**：考虑配置SSL证书
4. **定期更新**：保持Next.js和依赖包更新

## 🔄 更新与维护
```bash
# 更新代码后重新部署
cd ~/hermes-gui
git pull origin main  # 或复制新文件
npm install
npm run build
pm2 restart hermes-gui

# 查看日志
pm2 logs hermes-gui --lines 100
```

## 🆘 故障排除

### 问题：端口3001被占用
```bash
# 查找占用进程
sudo lsof -i :3001

# 如果被占用，选择其他端口如3002, 8080等
PORT=3002 npm start
```

### 问题：服务无法启动
```bash
# 检查Node.js版本
node --version  # 需要 >= 18

# 检查依赖
rm -rf node_modules package-lock.json
npm install

# 查看详细错误
npm start 2>&1 | tail -20
```

### 问题：无法访问外网
```bash
# 检查防火墙
sudo ufw status

# 检查服务器是否监听所有IP
netstat -tlnp | grep :3001
# 应该显示 0.0.0.0:3001 或 :::3001
```

## 🎉 完成标志
当你看到以下内容时，表示部署成功：
- 可以访问 http://47.85.13.35:3001
- 显示 Hermes GUI 登录界面
- 可以使用 admin/admin123 登录
- 仪表板页面正常显示

---

**项目已准备好部署，只需在服务器上执行上述步骤即可！**