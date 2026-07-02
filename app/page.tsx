export default function Home() {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      color: 'white',
      padding: '2rem',
      fontFamily: 'system-ui, sans-serif'
    }}>
      <h1 style={{ fontSize: '4rem', marginBottom: '1rem' }}>🚀 Hermes GUI</h1>
      <p style={{ fontSize: '1.5rem', marginBottom: '2rem', textAlign: 'center', maxWidth: '800px' }}>
        Professional Management Interface for Hermes AI Agent
      </p>
      
      <div style={{ 
        background: 'rgba(255,255,255,0.1)', 
        padding: '2rem',
        borderRadius: '1rem',
        backdropFilter: 'blur(10px)',
        maxWidth: '500px',
        width: '100%'
      }}>
        <h2 style={{ fontSize: '2rem', marginBottom: '1rem' }}>Login</h2>
        <form style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem' }}>Username</label>
            <input 
              type="text"
              defaultValue="admin"
              style={{ width: '100%', padding: '0.75rem', borderRadius: '0.5rem', border: 'none' }}
            />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem' }}>Password</label>
            <input 
              type="password"
              defaultValue="admin123"
              style={{ width: '100%', padding: '0.75rem', borderRadius: '0.5rem', border: 'none' }}
            />
          </div>
          <button 
            type="button"
            onClick={() => window.location.href = '/dashboard'}
            style={{
              background: 'white',
              color: '#764ba2',
              padding: '1rem',
              borderRadius: '0.5rem',
              border: 'none',
              fontSize: '1.1rem',
              fontWeight: 'bold',
              cursor: 'pointer',
              marginTop: '1rem'
            }}
          >
            Sign in to Dashboard →
          </button>
        </form>
      </div>
      
      <div style={{ marginTop: '2rem', textAlign: 'center', color: 'rgba(255,255,255,0.8)' }}>
        <p>Default credentials: admin / admin123</p>
        <p style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}>
          ⚠️ Remember to change these in production!
        </p>
      </div>
      
      <div style={{ 
        marginTop: '3rem',
        background: 'rgba(255,255,255,0.1)',
        padding: '2rem',
        borderRadius: '1rem',
        maxWidth: '800px',
        width: '100%'
      }}>
        <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Quick Deployment</h3>
        <div style={{ 
          display: 'flex', 
          flexDirection: 'column', 
          gap: '1rem',
          fontFamily: 'monospace'
        }}>
          <div style={{ background: 'rgba(0,0,0,0.3)', padding: '0.75rem', borderRadius: '0.5rem' }}>
            bash deploy-to-server.sh
          </div>
          <div style={{ 
            fontSize: '0.9rem',
            opacity: 0.9,
            lineHeight: '1.4'
          }}>
            Deploy to server: <strong>47.85.13.35</strong>
          </div>
        </div>
      </div>
    </div>
  );
}