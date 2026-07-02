export default function Dashboard() {
  const stats = {
    activeSessions: 4,
    totalSessions: 128,
    totalTokens: 1548000,
    totalCost: 156.42,
    averageResponseTime: 1850,
    successRate: 98.7,
    toolsUsed: 1248,
    modelsUsed: [
      { name: 'DeepSeek-V3.2', count: 56, tokens: 850000 },
      { name: 'Claude-3.5-Sonnet', count: 34, tokens: 650000 },
      { name: 'GPT-4o', count: 28, tokens: 480000 },
      { name: 'Qwen2.5-72B', count: 10, tokens: 320000 },
    ],
    systemInfo: {
      cpuUsage: 42,
      memoryUsage: 68,
      diskUsage: 34,
      uptime: '7 days, 12 hours',
    }
  };
  
  return (
    <div style={{ 
      minHeight: '100vh',
      background: '#f8fafc',
      padding: '2rem',
      fontFamily: 'system-ui, sans-serif'
    }}>
      {/* Header */}
      <header style={{ 
        background: 'white',
        padding: '1rem 2rem',
        borderRadius: '1rem',
        marginBottom: '2rem',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ 
            width: '40px', 
            height: '40px', 
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            borderRadius: '0.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontWeight: 'bold',
            fontSize: '1.25rem'
          }}>
            H
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 'bold', color: '#1e293b' }}>Hermes Dashboard</h1>
            <p style={{ margin: 0, fontSize: '0.875rem', color: '#64748b' }}>AI Agent Management Platform</p>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <span style={{ color: '#475569' }}>Welcome, <strong style={{ color: '#1e293b' }}>admin</strong></span>
          <button 
            style={{
              padding: '0.5rem 1.5rem',
              background: '#ef4444',
              color: 'white',
              border: 'none',
              borderRadius: '0.5rem',
              cursor: 'pointer',
              fontWeight: '500',
              transition: 'background 0.2s'
            }}
            onMouseOver={(e) => e.currentTarget.style.background = '#dc2626'}
            onMouseOut={(e) => e.currentTarget.style.background = '#ef4444'}
            onClick={() => window.location.href = '/'}
          >
            Sign out
          </button>
        </div>
      </header>
      
      <main>
        {/* Welcome Section */}
        <div style={{ marginBottom: '2rem' }}>
          <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem', color: '#1e293b', fontWeight: 'bold' }}>Welcome back, Administrator!</h2>
          <p style={{ color: '#64748b', fontSize: '1.125rem' }}>Here&apos;s an overview of your Hermes AI agents and current activity.</p>
        </div>
        
        {/* Stats Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '1.5rem',
          marginBottom: '2rem'
        }}>
          <StatCard 
            title="Active Sessions" 
            value={stats.activeSessions}
            color="#3b82f6"
            subtitle={`Total: ${stats.totalSessions} sessions`}
            icon="🚀"
          />
          <StatCard 
            title="Total Tokens" 
            value={stats.totalTokens.toLocaleString()}
            color="#10b981"
            subtitle={`Cost: $${stats.totalCost.toFixed(2)}`}
            icon="📊"
          />
          <StatCard 
            title="Success Rate" 
            value={`${stats.successRate}%`}
            color="#8b5cf6"
            subtitle={`Avg response: ${stats.averageResponseTime}ms`}
            icon="✅"
          />
          <StatCard 
            title="Tools Used" 
            value={stats.toolsUsed.toLocaleString()}
            color="#f59e0b"
            subtitle={`${stats.modelsUsed.length} models active`}
            icon="🛠️"
          />
        </div>
        
        {/* System Status */}
        <div style={{
          background: 'white',
          padding: '2rem',
          borderRadius: '1rem',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          marginBottom: '2rem'
        }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '1.5rem', color: '#1e293b' }}>System Status</h3>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '1.5rem'
          }}>
            <ProgressCard 
              title="CPU Usage" 
              value={stats.systemInfo.cpuUsage}
              color="#3b82f6"
              icon="⚡"
            />
            <ProgressCard 
              title="Memory" 
              value={stats.systemInfo.memoryUsage}
              color="#10b981"
              icon="💾"
            />
            <ProgressCard 
              title="Disk Space" 
              value={stats.systemInfo.diskUsage}
              color="#f59e0b"
              icon="💿"
            />
            <InfoCard 
              title="Uptime"
              value={stats.systemInfo.uptime}
              icon="⏱️"
            />
          </div>
        </div>
        
        {/* Quick Actions */}
        <div style={{
          background: 'white',
          padding: '2rem',
          borderRadius: '1rem',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          marginBottom: '2rem'
        }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '1.5rem', color: '#1e293b' }}>Quick Actions</h3>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '1rem'
          }}>
            <ActionButton 
              title="Start New Session"
              color="linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)"
              onClick={() => alert('Starting new Hermes session...')}
            />
            <ActionButton 
              title="Manage Sessions"
              color="#f1f5f9"
              textColor="#334155"
              onClick={() => alert('Opening session manager...')}
            />
            <ActionButton 
              title="View Tools"
              color="#f1f5f9"
              textColor="#334155"
              onClick={() => alert('Opening tools manager...')}
            />
            <ActionButton 
              title="System Settings"
              color="#f1f5f9"
              textColor="#334155"
              onClick={() => alert('Opening settings...')}
            />
          </div>
        </div>
        
        {/* Recent Activity & Model Usage Side-by-Side */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '2rem',
          marginBottom: '2rem'
        }}>
          {/* Recent Activity */}
          <div style={{
            background: 'white',
            padding: '2rem',
            borderRadius: '1rem',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
          }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '1.5rem', color: '#1e293b' }}>Recent Activity</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <ActivityItem 
                title="Security audit - OpenClaw installation"
                model="DeepSeek-V3.2"
                tokens="45K"
                status="active"
                color="#3b82f6"
              />
              <ActivityItem 
                title="Project development - dbubu.com platform"
                model="Claude-3.5-Sonnet"
                tokens="32K"
                status="completed"
                color="#10b981"
              />
              <ActivityItem 
                title="GUI interface design"
                model="GPT-4o"
                tokens="18K"
                status="completed"
                color="#8b5cf6"
              />
              <ActivityItem 
                title="Server deployment check"
                model="Qwen2.5-72B"
                tokens="78K"
                status="active"
                color="#f59e0b"
              />
            </div>
          </div>
          
          {/* Model Usage */}
          <div style={{
            background: 'white',
            padding: '2rem',
            borderRadius: '1rem',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
          }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '1.5rem', color: '#1e293b' }}>Model Usage</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {stats.modelsUsed.map((model, index) => (
                <ModelUsageItem 
                  key={model.name}
                  name={model.name}
                  count={model.count}
                  tokens={model.tokens}
                  percentage={Math.round((model.tokens / stats.totalTokens) * 100)}
                />
              ))}
            </div>
          </div>
        </div>
      </main>
      
      {/* Footer */}
      <footer style={{
        marginTop: '2rem',
        paddingTop: '2rem',
        borderTop: '1px solid #e2e8f0',
        textAlign: 'center',
        color: '#64748b',
        fontSize: '0.875rem'
      }}>
        <p>Hermes GUI v1.0 • Server: 47.85.13.35 • Last updated: {new Date().toLocaleTimeString()}</p>
        <p style={{ marginTop: '0.5rem', color: '#94a3b8' }}>
          Need help? Check the deployment guide or contact system administrator.
        </p>
      </footer>
    </div>
  );
}

// Reusable Components
function StatCard({ title, value, color, subtitle, icon }: any) {
  return (
    <div style={{
      background: 'white',
      padding: '1.5rem',
      borderRadius: '1rem',
      boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
      borderTop: `4px solid ${color}`
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <p style={{ color: '#64748b', fontSize: '0.875rem', marginBottom: '0.5rem' }}>{title}</p>
          <p style={{ fontSize: '2.5rem', fontWeight: 'bold', margin: 0, color: color }}>{value}</p>
          <p style={{ fontSize: '0.875rem', color: color, marginTop: '0.5rem', fontWeight: '500' }}>{subtitle}</p>
        </div>
        <div style={{ fontSize: '2rem' }}>{icon}</div>
      </div>
    </div>
  );
}

function ProgressCard({ title, value, color, icon }: any) {
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
        <span style={{ color: '#64748b' }}>{title}</span>
        <span style={{ fontWeight: 'bold', color: color }}>{value}%</span>
      </div>
      <div style={{
        height: '8px',
        background: '#e2e8f0',
        borderRadius: '4px',
        overflow: 'hidden'
      }}>
        <div style={{
          height: '100%',
          width: `${value}%`,
          background: color,
          borderRadius: '4px'
        }} />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.5rem' }}>
        <span style={{ fontSize: '1.25rem' }}>{icon}</span>
        <span style={{ fontSize: '0.875rem', color: '#64748b' }}>{value < 70 ? 'Good' : value < 90 ? 'Moderate' : 'High'} usage</span>
      </div>
    </div>
  );
}

function InfoCard({ title, value, icon }: any) {
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
        <span style={{ fontSize: '1.5rem' }}>{icon}</span>
        <span style={{ color: '#64748b' }}>{title}</span>
      </div>
      <div style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#1e293b' }}>{value}</div>
    </div>
  );
}

function ActionButton({ title, color, textColor = 'white', onClick }: any) {
  return (
    <button 
      style={{
        padding: '1rem',
        background: color,
        color: textColor,
        border: 'none',
        borderRadius: '0.75rem',
        cursor: 'pointer',
        fontWeight: '600',
        fontSize: '0.95rem',
        transition: 'transform 0.2s, box-shadow 0.2s'
      }}
      onMouseOver={(e) => {
        e.currentTarget.style.transform = 'translateY(-2px)';
        e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
      }}
      onMouseOut={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = 'none';
      }}
      onClick={onClick}
    >
      {title}
    </button>
  );
}

function ActivityItem({ title, model, tokens, status, color }: any) {
  return (
    <div style={{
      padding: '1rem',
      background: '#f8fafc',
      borderRadius: '0.75rem',
      borderLeft: `4px solid ${color}`,
      transition: 'background 0.2s'
    }}
    onMouseOver={(e) => e.currentTarget.style.background = '#f1f5f9'}
    onMouseOut={(e) => e.currentTarget.style.background = '#f8fafc'}
    >
      <div style={{ fontWeight: '600', color: '#1e293b', marginBottom: '0.25rem' }}>{title}</div>
      <div style={{ display: 'flex', gap: '1rem', fontSize: '0.875rem', color: '#64748b' }}>
        <span>Model: <strong>{model}</strong></span>
        <span>Tokens: <strong>{tokens}</strong></span>
        <span style={{
          padding: '0.125rem 0.5rem',
          borderRadius: '0.375rem',
          background: status === 'active' ? '#dcfce7' : '#fef3c7',
          color: status === 'active' ? '#166534' : '#92400e'
        }}>
          {status}
        </span>
      </div>
    </div>
  );
}

function ModelUsageItem({ name, count, tokens, percentage }: any) {
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
        <div style={{ fontWeight: '600', color: '#1e293b' }}>{name}</div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <span style={{ fontSize: '0.875rem', color: '#64748b' }}>{count} sessions</span>
          <span style={{ fontWeight: 'bold', color: '#3b82f6' }}>{percentage}%</span>
        </div>
      </div>
      <div style={{
        height: '8px',
        background: '#e2e8f0',
        borderRadius: '4px',
        overflow: 'hidden'
      }}>
        <div style={{
          height: '100%',
          width: `${percentage}%`,
          background: 'linear-gradient(90deg, #3b82f6, #8b5cf6)',
          borderRadius: '4px'
        }} />
      </div>
      <div style={{ fontSize: '0.875rem', color: '#64748b', marginTop: '0.25rem' }}>
        {tokens.toLocaleString()} tokens used
      </div>
    </div>
  );
}