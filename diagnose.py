#!/usr/bin/env python3
"""
服务器端口和服务诊断工具
"""

import subprocess
import sys
import time

def test_port(host, port):
    """测试端口是否开放"""
    try:
        # 使用curl测试HTTP端口
        result = subprocess.run(
            ["curl", "-s", "-f", "-m", "3", f"http://{host}:{port}"],
            capture_output=True,
            text=True
        )
        if result.returncode == 0:
            return "HTTP_OK"
        elif result.returncode == 7:  # Connection refused
            return "CLOSED"
        else:
            return "UNKNOWN"
    except Exception as e:
        return f"ERROR: {e}"

def main():
    host = "47.85.13.35"
    ports = [80, 3000, 3001, 8080]
    
    print(f"诊断服务器: {host}")
    print("=" * 50)
    
    for port in ports:
        status = test_port(host, port)
        print(f"端口 {port}: {status}")
    
    print("\n分析:")
    print("-" * 50)
    print("如果端口80 OK但3000/3001不通:")
    print("1. 服务器防火墙阻止了3000+端口")
    print("2. 只有Nginx (80) 配置了外部访问")
    print("3. 服务器服务可能只绑定到 localhost")
    
    print("\n建议步骤:")
    print("1. 检查服务器防火墙: sudo ufw status")
    print("2. 检查正在运行的服务: netstat -tlnp")
    print("3. 检查云安全组配置 (如果是云服务器)")

if __name__ == "__main__":
    main()