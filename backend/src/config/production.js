export const productionConfig = {
  // Security
  rateLimiting: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100 // limit each IP to 100 requests per windowMs
  },
  
  // CORS
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true
  },
  
  // Session
  session: {
    expiry: '24h'
  },
  
  // Password
  password: {
    minLength: 8,
    requireNumbers: true,
    requireUppercase: true
  },
  
  // Logging
  logging: {
    level: process.env.NODE_ENV === 'production' ? 'info' : 'debug'
  }
};

export default productionConfig;
