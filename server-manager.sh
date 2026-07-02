#!/bin/bash

# Hermes GUI 启动脚本
SERVICE_NAME="hermes-gui"
SERVER_DIR="/home/admin/hermes-gui"
LOG_FILE="/home/admin/hermes-gui/server.log"
PID_FILE="/home/admin/hermes-gui/server.pid"

case "$1" in
  start)
    echo "启动 Hermes GUI 服务 (v1.1.0)..."
    cd "$SERVER_DIR"
    nohup node improved-server-simple.js >> "$LOG_FILE" 2>&1 &
    echo $! > "$PID_FILE"
    echo "服务已启动，PID: $(cat $PID_FILE)"
    echo "日志文件: $LOG_FILE"
    echo "访问地址: http://47.85.13.35:3001"
    ;;
  stop)
    echo "停止 Hermes GUI 服务..."
    if [ -f "$PID_FILE" ]; then
      PID=$(cat "$PID_FILE")
      kill "$PID" 2>/dev/null
      rm -f "$PID_FILE"
      echo "服务已停止 (PID: $PID)"
    else
      echo "未找到PID文件，停止所有相关进程..."
      pkill -f "node.*simple-server" 2>/dev/null && echo "已停止" || echo "没有运行中的服务"
    fi
    ;;
  status)
    if [ -f "$PID_FILE" ]; then
      PID=$(cat "$PID_FILE")
      if ps -p "$PID" > /dev/null 2>&1; then
        echo "✅ Hermes GUI 正在运行 (PID: $PID)"
        echo "🔗 访问地址: http://47.85.13.35:3001"
        echo "📊 API 状态: http://47.85.13.35:3001/api/status"
        echo "📝 日志文件: $LOG_FILE"
        echo -n "📡 端口检查: "
        netstat -tlnp | grep 3001 > /dev/null && echo "✅ 监听中" || echo "❌ 未监听"
      else
        echo "❌ PID文件存在但进程未运行"
        rm -f "$PID_FILE"
      fi
    else
      echo "❌ Hermes GUI 未运行"
    fi
    ;;
  restart)
    $0 stop
    sleep 2
    $0 start
    ;;
  log)
    echo "显示最后50行日志:"
    tail -50 "$LOG_FILE"
    ;;
  *)
    echo "使用方法: $0 {start|stop|status|restart|log}"
    exit 1
    ;;
esac

exit 0