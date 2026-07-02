#!/bin/bash
# Hermes GUI Nginx代理修复脚本
# 此脚本添加到Nginx配置，无需开放额外端口

echo "🚀 Hermes GUI Nginx代理修复脚本"
echo "======================================"
echo "服务器: 47.85.13.35"
echo "目标: 通过Nginx代理Hermes GUI，无需开放端口3001"
echo ""

# 创建Nginx配置模板
CONFIG="
# Hermes GUI代理配置 - 自动添加
server {
    listen 80;
    server_name 47.85.13.35;
    
    # 保持现有配置...
    
    # Hermes GUI代理 (自动添加到现有配置)
    location /hermes/ {
        proxy_pass http://127.0.0.1:3001/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        
        # 重要：重写URL以正确传递到Hermes GUI
        rewrite ^/hermes/(.*)$ /\$1 break;
    }
    
    # 重定向根路径到/hermes/
    location = / {
        return 302 /hermes/;
    }
}
"

echo "1️⃣ 创建Nginx配置片段..."
echo "$CONFIG" > /tmp/hermes-gui-nginx.conf
echo "✅ 配置已保存到: /tmp/hermes-gui-nginx.conf"
echo ""

echo "2️⃣ 部署步骤 (需要SSH执行):"
echo "----------------------------------------"
echo "# 步骤1: SSH登录到服务器"
echo "ssh admin@47.85.13.35"
echo ""
echo "# 步骤2: 备份现有配置"
echo "sudo cp /etc/nginx/conf.d/dbubu.conf /etc/nginx/conf.d/dbubu.conf.backup"
echo ""
echo "# 步骤3: 添加Hermes GUI配置"
echo "cat << 'EOF' | sudo tee -a /etc/nginx/conf.d/dbubu.conf"
echo "# Hermes GUI代理配置"
echo "location /hermes/ {"
echo "    proxy_pass http://127.0.0.1:3001/;"
echo "    proxy_http_version 1.1;"
echo "    proxy_set_header Upgrade \$http_upgrade;"
echo "    proxy_set_header Connection 'upgrade';"
echo "    proxy_set_header Host \$host;"
echo "    proxy_set_header X-Real-IP \$remote_addr;"
echo "    proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;"
echo "    proxy_set_header X-Forwarded-Proto \$scheme;"
echo "    rewrite ^/hermes/(.*)$ /\$1 break;"
echo "}"
echo "EOF"
echo ""
echo "# 步骤4: 测试Nginx配置"
echo "sudo nginx -t"
echo ""
echo "# 步骤5: 重启Nginx"
echo "sudo systemctl reload nginx"
echo ""
echo "3️⃣ Hermes GUI安装命令 (服务器上执行):"
echo "----------------------------------------"
echo "# 安装Node.js (如果需要)"
echo "curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -"
echo "sudo apt-get install -y nodejs"
echo ""
echo "# 创建Hermes GUI目录"
echo "mkdir -p ~/hermes-gui"
echo "cd ~/hermes-gui"
echo ""
echo "# 复制文件（从当前目录）"
echo "# 需要将我们创建的hermes-gui项目文件上传到服务器"
echo ""
echo "# 安装依赖"
echo "npm install"
echo ""
echo "# 启动服务"
echo "HOST=0.0.0.0 PORT=3001 npm start"
echo ""
echo "4️⃣ 验证步骤:"
echo "----------------------------------------"
echo "# 测试本地访问"
echo "curl http://localhost:3001"
echo ""
echo "# 测试通过Nginx访问"
echo "curl http://47.85.13.35/hermes/"
echo ""
echo "# 查看日志"
echo "sudo tail -f /var/log/nginx/access.log"
echo ""
echo "5️⃣ 故障排除:"
echo "----------------------------------------"
echo "如果无法访问，检查:"
echo "1. Hermes GUI服务是否运行: ps aux | grep node.*3001"
echo "2. Nginx配置是否正确: sudo nginx -t"
echo "3. Nginx日志是否有错误: sudo tail -f /var/log/nginx/error.log"
echo "4. 防火墙是否阻止内部访问: sudo iptables -L -n"
echo ""
echo "🎉 完成！访问地址: http://47.85.13.35/hermes/"
echo "默认登录: admin / admin123"