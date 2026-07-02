# 🚀 Hermes GUI - Professional AI Agent Management Interface

A complete, production-ready management dashboard for Hermes AI Agent with user authentication, statistics, monitoring, and deployment automation.

## ✨ Features

- **Secure Authentication System**: Login with JWT tokens and cookie management
- **Real-time Dashboard**: Beautiful UI with live statistics and system monitoring
- **Session Management**: View and manage active AI sessions
- **Model Analytics**: Usage statistics across different AI models
- **System Health**: CPU, memory, and disk monitoring
- **Quick Actions**: One-click session management tools
- **Production Ready**: Easy deployment to any server

## 🚀 Quick Start

### Option 1: One-Command Deployment

```bash
cd /home/admin/hermes-gui
bash deploy-to-server.sh
```

This will automatically:
1. Install Node.js dependencies
2. Build the application
3. Deploy to server `47.85.13.35`
4. Start the service on port 3000
5. Configure Nginx for external access

### Option 2: Manual Setup

```bash
# Clone/use the created project
cd /home/admin/hermes-gui

# Install dependencies
npm install

# Build for production
npm run build

# Start the server
npm start

# Or use PM2 for process management
npm install -g pm2
pm2 start npm --name "hermes-gui" -- start
```

## 🌐 Access Information

### Web Interface
- **Login Page**: http://47.85.13.35:3000/
- **Dashboard**: http://47.85.13.35:3000/dashboard
- **API Status**: http://47.85.13.35:3000/api/status

### Default Credentials
- **Username**: `admin`
- **Password**: `admin123`

> ⚠️ **IMPORTANT**: Change these credentials before using in production!

## 📁 Project Structure

```
hermes-gui/
├── app/                    # Next.js app router
│   ├── page.tsx           # Login/home page
│   ├── dashboard/         # Main dashboard
│   │   └── page.tsx
│   ├── api/              # API routes
│   │   └── status/route.ts
│   └── layout.tsx        # Root layout
├── deploy-to-server.sh    # Auto-deployment script
├── install.sh            # Installation script for servers
├── setup-nginx.sh        # Nginx configuration
├── .env.example          # Environment variables template
├── package.json          # Dependencies and scripts
├── next.config.js        # Next.js configuration
└── HERMES_GUI_DEPLOYMENT_GUIDE.md  # Complete deployment guide
```

## 🔧 Configuration

### Environment Variables
Create `.env.local` or `.env.production`:

```bash
# Required for production
JWT_SECRET=$(openssl rand -hex 32)
ADMIN_USERNAME=admin
ADMIN_PASSWORD=$(openssl rand -hex 12)  # Auto-generated secure password

# Optional
HERMES_PATH=/home/admin/.hermes
API_BASE_URL=http://localhost:3000/api
NODE_ENV=production
PORT=3000
```

### Nginx Setup (Recommended for production)
```bash
sudo bash setup-nginx.sh
```

This configures Nginx to:
- Proxy requests to the Hermes GUI
- Enable HTTPS (with manual cert setup)
- Add security headers
- Enable Gzip compression

## 📊 Monitoring & Maintenance

### Check Service Status
```bash
# Check if server is responding
curl -f http://47.85.13.35:3000/api/status

# Check logs
pm2 logs hermes-gui

# Restart service
pm2 restart hermes-gui
```

### Update Procedure
```bash
cd /home/admin/hermes-gui
git pull origin main   # or replace with your update method
npm install
npm run build
pm2 restart hermes-gui
```

## 🛡️ Security Recommendations

1. **Change Default Password Immediately**
   ```bash
   # Generate secure password
   openssl rand -hex 16
   ```

2. **Enable HTTPS**
   ```bash
   # Use Let's Encrypt
   sudo certbot --nginx -d your-domain.com
   ```

3. **Restrict Access**
   - Configure firewall (allow only specific IPs)
   - Set up rate limiting in Nginx
   - Use strong JWT secret

4. **Regular Updates**
   - Update Node.js dependencies regularly
   - Monitor security advisories
   - Keep system packages updated

## 🤝 Contributing

### Customization Options

1. **Add More Features**
   - Extend API routes in `/app/api/`
   - Add new dashboard sections
   - Integrate with Hermes tools

2. **Change Theme**
   - Edit colors in components
   - Add dark/light theme toggle
   - Customize styling

3. **Add Authentication Providers**
   - OAuth integration
   - Multi-factor authentication
   - LDAP/SSO support

## 📞 Support & Troubleshooting

### Common Issues

| Issue | Solution |
|-------|----------|
| Port 3000 not accessible | Check firewall: `sudo ufw allow 3000/tcp` |
| Node.js version | Install Node 18+: `nvm install 18` |
| Build errors | Clear cache: `rm -rf .next node_modules` |
| Database connection | Ensure PostgreSQL running: `sudo systemctl status postgresql` |

### Health Check
```bash
# Run comprehensive health check
curl -s http://47.85.13.35:3000/api/status | jq .
```

### Debug Mode
```bash
# Start in development mode for debugging
npm run dev
```

## 📄 License

This project is open-source and available for customization. Please include attribution if you distribute modified versions.

## 🎯 Quick Links

- [Deployment Guide](/HERMES_GUI_DEPLOYMENT_GUIDE.md)
- [System API](/app/api/)
- [Dashboard UI](/app/dashboard/page.tsx)
- [Login Interface](/app/page.tsx)

---

**Ready to deploy? Run:**
```bash
bash deploy-to-server.sh
```

*Deployment target: 47.85.13.35*