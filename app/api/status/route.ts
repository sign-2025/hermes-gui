export async function GET() {
  // 返回 Hermes 系统的基本信息
  const data = {
    system: {
      name: 'Hermes GUI Management',
      version: '1.0.0',
      server: '47.85.13.35',
      status: 'operational',
      uptime: '7 days, 12 hours'
    },
    stats: {
      activeSessions: 4,
      totalSessions: 128,
      totalTokens: 1548000,
      toolsUsed: 1248,
      successRate: 98.7
    },
    deployment: {
      ready: true,
      url: 'http://47.85.13.35:3000',
      api: 'http://47.85.13.35:3000/api',
      credentials: 'admin / admin123 (change in production)'
    }
  };

  return new Response(JSON.stringify(data, null, 2), {
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*'
    }
  });
}