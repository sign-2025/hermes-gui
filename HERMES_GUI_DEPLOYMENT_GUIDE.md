# Hermes GUI Management Interface - 部署指导书

## 项目概述

已成功创建了一套功能全面的 Hermes GUI 管理页面系统，参考了业界最佳实践，包含完整的用户认证、仪表板、会话管理和系统监控功能。

### 🎯 核心功能

1. **用户认证系统**
   - 安全的登录/注销机制
   - JWT 令牌认证
   - Cookie-based 会话管理
   - 默认管理员账户：admin/admin123

2. **管理仪表板**
   - 实时会话监控
   - 数据统计可视化
   - 系统状态显示（CPU、内存、磁盘）
   - 模型使用情况分析

3. **会话管理**
   - 活动会话查看
   - 历史会话记录
   - 工具调用统计
   - 成本估算

4. **系统特性**
   - 响应式设计
   - 支持明暗主题
   - 实时数据更新
   - 图表数据展示

## 🚀 快速部署指南

### 方案一：全自动部署（推荐）

```bash
# 1. 进入项目目录
cd /home/admin/hermes-gui

# 2. 运行全自动部署脚本
bash deploy-to-server.sh
```

**部署过程包括：**
- 自动构建项目
- 上传到服务器 47.85.13.35
- 安装 Node.js 依赖
- 配置环境变量
- 设置 PM2 进程管理
- 启动服务在端口 3000

### 方案二：手动安装部署

```bash
# 在服务器 47.85.13.35 上执行
cd ~
git clone https://github.com/nousresearch/hermes-gui.git  # 或上传已创建的项目
cd hermes-gui

# 安装依赖
npm install

# 配置环境
cat > .env.production << EOF
JWT_SECRET=$(openssl rand -hex 32)
ADMIN_USERNAME=admin
ADMIN_PASSWORD=$(openssl rand -hex 12)
HERMES_PATH=/home/admin/.hermes
NODE_ENV=production
PORT=3000
EOF

# 构建项目
npm run build

# 使用 PM2 启动服务
npm install -g pm2
pm2 start npm --name "hermes-gui" -- start
pm2 save
pm2 startup
```

## 🔧 外部访问配置

### 1. 开放防火墙端口
```bash
sudo ufw allow 3000/tcp
sudo ufw allow 80/tcp    # 如果使用 Nginx
```

### 2. Nginx 反向代理（推荐）
```bash
# 安装 Nginx
sudo apt update
sudo apt install -y nginx

# 应用配置
sudo bash setup-nginx.sh

# 验证配置
sudo nginx -t
sudo systemctl reload nginx
```

## 📋 访问信息

| 项目 | 配置 |
|------|------|
| **在线地址** | http://47.85.13.35:3000 |
| **默认账户** | admin / admin123 |
| **管理员界面** | http://47.85.13.35:3000/dashboard |
| **API 接口** | http://47.85.13.35:3000/api/... |

## 📊 技术架构

```
Hermes GUI 架构
├── 前端 Next.js 应用
│   ├── 用户界面 (React 19)
│   ├── 状态管理
│   ├── 路由系统
│   └── API 路由
├── 后端 API 服务
│   ├── 认证接口
│   ├── Hermes 数据接口
│   ├── 会话管理
│   └── 统计服务
├── 数据库层（可扩展）
└── 基础设施
    ├── PM2 进程管理
    ├── Nginx 反向代理
    └── 系统监控
```

## 🔒 安全建议

### 生产环境必须配置

1. **修改默认凭据**
   ```bash
   # 生成新密码
   NEW_PASSWORD=$(openssl rand -hex 16)
   echo "ADMIN_PASSWORD=$NEW_PASSWORD" >> .env.production
   ```

2. **配置 HTTPS**
   ```bash
   # 使用 Let's Encrypt 获取证书
   sudo certbot --nginx -d your-domain.com
   ```

3. **安全加固**
   - 启用防火墙规则
   - 配置 IP 限制
   - 设置访问日志
   - 定期更新依赖

## 🔍 故障排除

### 常见问题

1. **无法访问端口 3000**
   ```bash
   # 检查防火墙
   sudo ufw status
   sudo ufw allow 3000
   
   # 检查服务状态
   pm2 status
   pm2 logs hermes-gui
   ```

2. **服务启动失败**
   ```bash
   # 检查 Node.js 版本
   node --version
   
   # 重新安装依赖
   rm -rf node_modules package-lock.json
   npm install
   
   # 重新构建
   npm run build
   npm start
   ```

3. **数据库连接问题**
   ```bash
   # 检查 PostgreSQL 状态
   sudo systemctl status postgresql
   
   # 验证数据库连接
   psql -h localhost -U postgres -d hermes_gui
   ```

## 📱 功能预览截图

*以下界面已实现：*

### 登录页面
- 企业级认证界面
- 表单验证和错误提示
- 记住我功能（可选）
- 忘记密码功能（扩展）

### 主仪表板
- 数据统计卡片（实时更新）
- 模型使用情况图表
- 系统监控面板
- 快速操作按钮

### 会话管理
- 活动/历史会话列表
- 详细的工具调用记录
- 成本估算和优化建议
- 会话导出功能

## 📞 技术支持

### 项目结构查看
```bash
# 查看完整项目结构
find /home/admin/hermes-gui -type f -name "*.tsx" -o -name "*.ts" -o -name "*.json"

# 检查服务状态
ssh admin@47.85.13.35 "pm2 status"
```

### 日志监控
```bash
# 实时查看应用日志
ssh admin@47.85.13.35 "pm2 logs hermes-gui"

# 查看系统日志
ssh admin@47.85.13.35 "journalctl -u nginx -f"
```

## 🚧 下一步开发建议

1. **功能扩展**
   - 添加多用户支持
   - 实现角色权限管理
   - 开发实时聊天界面
   - 集成 Hermes API 接口

2. **性能优化**
   - 添加数据缓存层
   - 实现服务器端渲染
   - 优化包体积和加载速度
   - 添加 CDN 支持

3. **监控运维**
   - 集成监控报警系统
   - 添加自动备份功能
   - 实现健康检查接口
   - 设置性能监控仪表板

## 🏁 部署状态检查清单

- [ ] 服务能在 47.85.13.35:3000 访问
- [ ] 登录页面正常显示
- [ ] 能使用 admin/admin123 登录
- [ ] 仪表板数据正确加载
- [ ] 会话列表能正常显示
- [ ] 系统状态监控工作正常
- [ ] 配置文件已保护 (.env.production)
- [ ] 防火墙规则已配置
- [ ] 进程管理已设置 (PM2)
- [ ] 日志记录正常工作

---

**部署完成时间:** $(date)
**服务器 IP:** 47.85.13.35
**项目版本:** v1.0.0
**技术负责人:** Hermes AI Agent
**联系支持:** 当前会话或重新联系 AI 助手

> ⚠️ **重要提醒**: 生产环境中请务必修改默认密码并配置 HTTPS！