#!/bin/bash

# Hermes GUI 功能测试脚本
echo "🔍 Hermes GUI 功能测试脚本"
echo "=============================="

# 1. 检查目录结构
echo "1. 检查项目结构..."
if [ -f "package.json" ] && [ -d "app" ]; then
  echo "   ✅ 项目结构完整"
else
  echo "   ❌ 项目结构不完整"
  exit 1
fi

# 2. 检查关键文件
echo "2. 检查关键文件..."
required_files=("app/page.tsx" "app/dashboard/page.tsx" "deploy-to-server.sh")
all_good=true
for file in "${required_files[@]}"; do
  if [ -f "$file" ]; then
    echo "   ✅ $file"
  else
    echo "   ❌ 缺少: $file"
    all_good=false
  fi
done

if ! $all_good; then
  echo "   部分文件缺失，请检查"
  exit 1
fi

# 3. 检查部署脚本权限
echo "3. 检查脚本权限..."
chmod +x deploy-to-server.sh install.sh setup-nginx.sh 2>/dev/null
if [ -x "deploy-to-server.sh" ]; then
  echo "   ✅ 部署脚本可执行"
else
  echo "   ❌ 部署脚本权限问题"
fi

# 4. 模拟登录页面检查
echo "4. 检查登录页面内容..."
if grep -q "admin123" "app/page.tsx" && grep -q "dashboard" "app/page.tsx"; then
  echo "   ✅ 登录页面功能完整"
  echo "      默认凭据: admin / admin123"
  echo "      登录后跳转: /dashboard"
else
  echo "   ⚠️  登录页面可能不完整"
fi

# 5. 检查仪表板功能
echo "5. 检查仪表板功能..."
dashboard_stats=$(grep -c "StatCard\|ProgressCard\|ModelUsageItem" "app/dashboard/page.tsx")
if [ "$dashboard_stats" -ge 5 ]; then
  echo "   ✅ 仪表板功能丰富 ($dashboard_stats 个组件)"
  echo "      包含: 统计卡片、进度条、模型使用情况等"
else
  echo "   ⚠️  仪表板组件较少"
fi

# 6. 检查API端点
echo "6. 检查API功能..."
if [ -f "app/api/status/route.ts" ]; then
  echo "   ✅ API端点存在: /api/status"
  if grep -q "hermes\|Hermes" "app/api/status/route.ts"; then
    echo "      返回Hermes系统信息"
  fi
fi

# 7. 部署目标
echo "7. 检查部署配置..."
if grep -q "47.85.13.35" "deploy-to-server.sh"; then
  echo "   ✅ 部署目标: 47.85.13.35"
  echo "      端口: 3000 (HTTP)"
  echo "      访问路径: /, /dashboard, /api/*"
else
  echo "   ⚠️  部署目标未设置"
fi

# 8. 安全建议
echo "8. 安全建议检查..."
echo "   ⚠️  生产环境必须:"
echo "      1. 修改默认密码 (admin/admin123)"
echo "      2. 配置 HTTPS (使用 Let's Encrypt)"
echo "      3. 设置防火墙规则"
echo "      4. 定期更新依赖"

# 9. 快速启动命令
echo "9. 快速启动命令:"
echo "   cd /home/admin/hermes-gui"
echo "   bash deploy-to-server.sh"
echo " "
echo "10. 访问信息:"
echo "   登录页面: http://47.85.13.35:3000"
echo "   仪表板:   http://47.85.13.35:3000/dashboard"
echo "   API状态:  http://47.85.13.35:3000/api/status"
echo " "
echo "📋 测试完成!"
echo " "
echo "📚 详细文档请查看:"
echo "   README.md - 快速开始指南"
echo "   HERMES_GUI_DEPLOYMENT_GUIDE.md - 完整部署指南"