import 'dotenv/config';

function requiredInProduction(name) {
  const value = process.env[name];
  if (process.env.NODE_ENV === 'production' && !value) {
    throw new Error(`${name} must be configured in production.`);
  }
  return value;
}

export const env = {
  corsOrigin: requiredInProduction('CORS_ORIGIN') || 'http://localhost:5173',
  databaseUrl: requiredInProduction('DATABASE_URL'),
  jwtSecret: requiredInProduction('JWT_SECRET') || 'development-only-secret',
  port: Number(process.env.PORT || 3000),
};

export function requireDatabaseUrl() {
  if (!env.databaseUrl) {
    throw new Error('DATABASE_URL is required to run migrations or seed users.');
  }

  return env.databaseUrl;
}
