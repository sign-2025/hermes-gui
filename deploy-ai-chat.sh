#!/bin/bash
# AI对话服务器部署脚本
# 用于部署Hermes AI Chat v2.0.0 (真正的AI对话界面)

set -e

SERVER_IP="47.85.13.35"
PORT="3002"  # 使用3002端口，避免与现有服务冲突
PROJECT_DIR="/home/admin/hermes-ai-chat"
SERVER_FILE="ai-chat-server.js"
GITHUB_USER="admin"

echo "🚀 开始部署 Hermes AI Chat v2.0.0 (真正的AI对话界面)"
echo "================================================"
echo "服务器: $SERVER_IP"
echo "端口: $PORT"
echo "项目目录: $PROJECT_DIR"
echo "================================================"

# 1. 检查是否已有服务运行
echo -e "\n📊 检查现有服务..."
if ps aux | grep -v grep | grep -q "node.*$SERVER_FILE"; then
    echo "⚠️  检测到已有服务运行，尝试停止..."
    PID=$(pgrep -f "$SERVER_FILE" | head -1)
    if [ ! -z "$PID" ]; then
        kill -9 $PID
        echo "✅ 已停止进程 $PID"
    fi
fi

# 2. 检查端口占用
if netstat -tuln 2>/dev/null | grep -q ":$PORT "; then
    echo "⚠️  端口 $PORT 已被占用，尝试释放..."
    PID_PORT=$(lsof -ti:$PORT 2>/dev/null || echo "")
    if [ ! -z "$PID_PORT" ]; then
        kill -9 $PID_PORT
        echo "✅ 已停止占用端口 $PORT 的进程 $PID_PORT"
    fi
fi

# 3. 切换到项目目录
echo -e "\n📁 设置项目目录..."
mkdir -p "$PROJECT_DIR"
cd "$PROJECT_DIR"

# 4. 复制服务器文件
echo -e "\n📄 复制服务器文件..."
cp ~/hermes-gui/ai-chat-server.js "$PROJECT_DIR/$SERVER_FILE"
cp ~/hermes-gui/server-manager.sh "$PROJECT_DIR/" 2>/dev/null || echo "未找到管理脚本，跳过..."

# 5. 创建新的管理脚本
echo -e "\n🔧 创建服务管理脚本..."
cat > "$PROJECT_DIR/ai-chat-manager.sh" << 'EOF'
#!/bin/bash
# AI对话服务器管理脚本

SERVER_FILE="ai-chat-server.js"
PID_FILE="ai-chat.pid"
LOG_FILE="ai-chat.log"
PORT="3002"

cd "$(dirname "$0")"

function status() {
    if [ -f "$PID_FILE" ]; then
        PID=$(cat "$PID_FILE")
        if ps -p "$PID" > /dev/null 2>&1; then
            echo "✅ AI对话服务器正在运行 (PID: $PID)"
            echo "🌐 访问地址: http://47.85.13.35:3002"
            echo "🔗 登录: http://47.85.13.35:3002/login"
            echo "🤖 对话: http://47.85.13.35:3002/chat"
            echo "📖 历史: http://47.85.13.35:3002/history"
            echo -e "\n📊 状态检查:"
            curl -s "http://127.0.0.1:$PORT/api/status" || echo "API暂时不可用"
        else
            echo "❌ PID文件存在但进程未运行"
            rm -f "$PID_FILE"
        fi
    else
        echo "❌ AI对话服务器未运行"
    fi
}

function start() {
    if [ -f "$PID_FILE" ]; then
        PID=$(cat "$PID_FILE")
        if ps -p "$PID" > /dev/null 2>&1; then
            echo "⚠️  服务器已在运行 (PID: $PID)"
            status
            return
        fi
    fi
    
    echo "🚀 启动AI对话服务器..."
    nohup node "$SERVER_FILE" > "$LOG_FILE" 2>&1 &
    PID=$!
    echo "$PID" > "$PID_FILE"
    sleep 2
    
    if ps -p "$PID" > /dev/null 2>&1; then
        echo "✅ AI对话服务器启动成功 (PID: $PID)"
        echo "📡 服务已在端口 $PORT 监听"
        echo "🌐 外部访问地址: http://47.85.13.35:$PORT"
        echo -e "\n🔐 登录凭证:"
        echo "   管理员: admin / admin123"
        echo "   普通用户: user / user123"
        echo -e "\n📝 查看日志: $PWD/$LOG_FILE"
    else
        echo "❌ 启动失败，查看日志: $LOG_FILE"
        rm -f "$PID_FILE"
        cat "$LOG_FILE"
    fi
}

function stop() {
    if [ -f "$PID_FILE" ]; then
        PID=$(cat "$PID_FILE")
        if kill -0 "$PID" 2>/dev/null; then
            kill -9 "$PID"
            echo "✅ 已停止AI对话服务器 (PID: $PID)"
            rm -f "$PID_FILE"
        else
            echo "⚠️  进程已不存在"
            rm -f "$PID_FILE"
        fi
    else
        echo "❌ 未找到PID文件"
        PID=$(pgrep -f "$SERVER_FILE" 2>/dev/null || echo "")
        if [ ! -z "$PID" ]; then
            echo "⚠️  检测到进程 $PID，尝试停止..."
            kill -9 $PID
            echo "✅ 已停止进程"
        fi
    fi
}

function restart() {
    echo "🔄 重启AI对话服务器..."
    stop
    sleep 1
    start
}

function log() {
    if [ -f "$LOG_FILE" ]; then
        echo "📝 AI对话服务器日志 (最后100行):"
        echo "========================================="
        tail -n 100 "$LOG_FILE"
        echo "========================================="
    else
        echo "📝 日志文件不存在"
    fi
}

function test() {
    echo "🔍 测试API连接..."
    echo "1. 测试服务状态:"
    curl -s "http://127.0.0.1:$PORT/api/status" || echo "服务未响应"
    echo -e "\n2. 测试端到端可用性:"
    echo "本地URL: http://127.0.0.1:$PORT"
    echo "外部URL: http://47.85.13.35:$PORT"
    echo "登录URL: http://47.85.13.35:$PORT/login"
    echo "对话URL: http://47.85.13.35:$PORT/chat"
    echo "历史URL: http://47.85.13.35:$PORT/history"
    echo -e "\n3. 防火墙检查:"
    if netstat -tuln 2>/dev/null | grep -q ":$PORT "; then
        echo "✅ 端口 $PORT 正在监听"
    else
        echo "❌ 端口 $PORT 未监听"
    fi
}

case "$1" in
    start)
        start
        ;;
    stop)
        stop
        ;;
    restart)
        restart
        ;;
    status)
        status
        ;;
    log)
        log
        ;;
    test)
        test
        ;;
    *)
        echo "用法: $0 {start|stop|restart|status|log|test}"
        echo ""
        echo "🎯 这是一个真正的AI对话界面，功能包括:"
        echo "   🤖 类ChatGPT的聊天界面"
        echo "   📖 对话历史记录"
        echo "   👤 用户认证系统"
        echo "   📊 实时对话管理"
        echo ""
        echo "📌 请首先运行: $0 start"
        echo "📌 访问: http://47.85.13.35:3002/chat"
        exit 1
        ;;
esac
EOF

chmod +x "$PROJECT_DIR/ai-chat-manager.sh"

# 6. 创建系统服务
echo -e "\n⚙️  创建系统服务配置..."
cat > /tmp/hermes-ai-chat.service << EOF
[Unit]
Description=Hermes AI Chat Server v2.0.0
After=network.target

[Service]
Type=simple
User=$GITHUB_USER
WorkingDirectory=$PROJECT_DIR
Environment="PORT=$PORT"
ExecStart=$PROJECT_DIR/ai-chat-manager.sh start
ExecStop=$PROJECT_DIR/ai-chat-manager.sh stop
Restart=always
StandardOutput=append:$PROJECT_DIR/systemd.log
StandardError=append:$PROJECT_DIR/systemd-error.log

[Install]
WantedBy=multi-user.target
EOF

if [ -d "/etc/systemd/system/" ]; then
    sudo cp /tmp/hermes-ai-chat.service /etc/systemd/system/ 2>/dev/null && echo "✅ 创建系统服务配置" || echo "⚠️  无法创建系统服务（可能需要sudo）"
else
    echo "⚠️  未找到systemd目录，跳过系统服务配置"
fi

# 7. 启动服务器
echo -e "\n🚀 启动AI对话服务器..."
"$PROJECT_DIR/ai-chat-manager.sh" start

# 8. 防火墙配置检查
echo -e "\n🔥 检查防火墙规则..."
echo "当前监听的端口:"
netstat -tuln 2>/dev/null | grep LISTEN | grep ":$PORT\|:3001" || echo "未找到相关端口"

# 9. 测试连接
echo -e "\n🔍 测试服务器连接..."
sleep 2
echo "1. 本地API测试:"
curl -s -o /dev/null -w "HTTP状态码: %{http_code}\n" "http://127.0.0.1:$PORT/api/status" || echo "本地测试失败"

echo -e "\n2. 服务可用性测试:"
if ps aux | grep -v grep | grep -q "$SERVER_FILE"; then
    echo "✅ 服务器进程运行中"
else
    echo "❌ 服务器进程未找到"
fi

# 10. 创建访问指南
echo -e "\n📝 创建访问指南..."
cat > "$PROJECT_DIR/AI_CHAT_GUIDE.md" << EOF
# Hermes AI Chat v2.0.0 使用指南

## 🚀 快速开始

### 访问地址
- **主登录页**: http://47.85.13.35:3002/login
- **AI对话界面**: http://47.85.13.35:3002/chat
- **历史记录**: http://47.85.13.35:3002/history
- **API状态**: http://47.85.13.35:3002/api/status

### 登录凭证
- **管理员账户**: admin / admin123
- **普通用户**: user / user123

## 🎯 核心功能

### 1. 🤖 AI对话界面
- 类似ChatGPT的现代化聊天界面
- 支持实时对话和思考状态显示
- 支持多行输入和回车发送
- 响应式设计，适合各种设备

### 2. 📖 对话历史记录
- 自动保存所有对话历史
- 按时间排序的对话列表
- 支持清空历史记录
- 显示对话时间戳和使用的模型

### 3. 👤 用户管理系统
- 完整的登录/登出功能
- 用户角色管理（管理员/普通用户）
- 会话管理和Token验证

### 4. 📊 实时数据统计
- 在线用户统计
- 对话计数和Token使用
- API调用统计

## 🔧 服务管理

### 基础命令
\`\`\`bash
# 查看状态
$PROJECT_DIR/ai-chat-manager.sh status

# 启动服务
$PROJECT_DIR/ai-chat-manager.sh start

# 停止服务
$PROJECT_DIR/ai-chat-manager.sh stop

# 重启服务
$PROJECT_DIR/ai-chat-manager.sh restart

# 查看日志
$PROJECT_DIR/ai-chat-manager.sh log

# 运行测试
$PROJECT_DIR/ai-chat-manager.sh test
\`\`\`

### 自动启动
\`\`\`bash
# 启用系统服务（如果可用）
sudo systemctl enable hermes-ai-chat
sudo systemctl start hermes-ai-chat
\`\`\`

## 📡 API接口

### 公开接口
- \`GET http://47.85.13.35:3002/api/status\` - 服务器状态
- \`GET http://47.85.13.35:3002/\` - 重定向到登录页

### 需要认证的接口
- \`POST http://47.85.13.35:3002/api/login\` - 用户登录
- \`POST http://47.85.13.35:3002/api/logout\` - 用户登出
- \`POST http://47.85.13.35:3002/api/ai/chat\` - AI对话
- \`GET http://47.85.13.35:3002/api/conversations\` - 获取对话历史
- \`POST http://47.85.13.35:3002/api/conversations/clear\` - 清空历史
- \`GET http://47.85.13.35:3002/api/sessions\` - 获取会话列表
- \`GET http://47.85.13.35:3002/api/stats\` - 获取统计信息

## 🔐 安全注意事项

1. **默认凭证**: 请记得在正式环境中修改默认用户名和密码
2. **防火墙**: 确保端口3002在防火墙中已正确配置
3. **会话超时**: 默认会话超时时间为24小时
4. **数据存储**: 对话数据存储在内存中，重启后会丢失

## 🐛 故障排除

### 常见问题

1. **无法访问页面**
   - 检查防火墙规则: \`sudo ufw allow 3002/tcp\`
   - 检查服务状态: \`$PROJECT_DIR/ai-chat-manager.sh status\`
   - 查看日志: \`$PROJECT_DIR/ai-chat-manager.sh log\`

2. **登录失败**
   - 确认用户名和密码正确
   - 检查网络连接
   - 查看API响应: \`curl http://127.0.0.1:3002/api/status\`

3. **AI响应慢**
   - 查看服务器负载
   - 检查网络延迟
   - 查看日志中的错误信息

### 联系方式
如有问题，请联系系统管理员。

---

**最后更新**: $(date)
**版本**: v2.0.0
**服务器**: $SERVER_IP
EOF

echo "✅ 访问指南已创建: $PROJECT_DIR/AI_CHAT_GUIDE.md"

# 11. 显示最终状态
echo -e "\n================================================"
echo "🎉 Hermes AI Chat v2.0.0 部署完成！"
echo "================================================"
echo "🤖 您现在可以通过以下方式访问:"
echo ""
echo "🔗 **主登录页**: http://47.85.13.35:3002/login"
echo "💬 **AI对话界面**: http://47.85.13.35:3002/chat"
echo "📖 **历史记录**: http://47.85.13.35:3002/history"
echo "📊 **API状态**: http://47.85.13.35:3002/api/status"
echo ""
echo "👤 **测试账户**:"
echo "   管理员: admin / admin123"
echo "   普通用户: user / user123"
echo ""
echo "🔧 **管理命令**:"
echo "   查看状态: cd $PROJECT_DIR && ./ai-chat-manager.sh status"
echo "   重启服务: cd $PROJECT_DIR && ./ai-chat-manager.sh restart"
echo "   查看日志: cd $PROJECT_DIR && ./ai-chat-manager.sh log"
echo ""
echo "📝 **详细信息**:"
echo "   查看完整指南: cat $PROJECT_DIR/AI_CHAT_GUIDE.md"
echo "================================================"
echo "🚀 立即体验: http://47.85.13.35:3002/chat"
echo "================================================"

exit 0