export const getHealth = (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'InfoBullets API',
    version: '1.0.0',
    milestone: 'Milestone 1 - Scaffolding & Health Check',
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor(process.uptime()),
    environment: process.env.NODE_ENV || 'development'
  });
};
