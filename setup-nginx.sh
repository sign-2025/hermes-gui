#!/bin/bash
echo "Nginx Reverse Proxy Setup for Hermes GUI"
echo "=========================================="

cat > /tmp/nginx-hermes.conf << 'EOF'
server {
    listen 80;
    server_name 47.85.13.35;

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;

    # Compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/javascript application/xml+rss application/json;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # Timeouts
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }

    # Cache static assets
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
        proxy_pass http://127.0.0.1:3000;
    }
}
EOF

echo "Nginx configuration created at /tmp/nginx-hermes.conf"
echo ""
echo "To apply this configuration:"
echo "1. Copy to nginx sites:"
echo "   sudo cp /tmp/nginx-hermes.conf /etc/nginx/sites-available/hermes-gui"
echo ""
echo "2. Enable the site:"
echo "   sudo ln -sf /etc/nginx/sites-available/hermes-gui /etc/nginx/sites-enabled/"
echo ""
echo "3. Remove default (if exists):"
echo "   sudo rm -f /etc/nginx/sites-enabled/default"
echo ""
echo "4. Test configuration:"
echo "   sudo nginx -t"
echo ""
echo "5. Reload nginx:"
echo "   sudo systemctl reload nginx"
echo ""
echo "Then access at: http://47.85.13.35"