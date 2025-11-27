/**
 * Configuration - Centralizar configuración de la aplicación
 * Variables de entorno con valores por defecto
 * 
 * Patrón: Configuration Object
 */

require('dotenv').config();

const config = {
  // Servidor
  server: {
    port: process.env.PORT || 3001,
    env: process.env.NODE_ENV || 'development',
    host: process.env.HOST || 'localhost',
  },

  // Base de datos
  database: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    name: process.env.DB_NAME || 'auth_db',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
  },

  // JWT
  jwt: {
    secret: process.env.JWT_SECRET || 'super-secret-key-change-in-production-min-32-chars',
    expiresIn: process.env.JWT_EXPIRES_IN || '24h',
  },

  // Bcrypt
  bcrypt: {
    saltRounds: parseInt(process.env.BCRYPT_ROUNDS || '10', 10),
  },

  // CORS
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    credentials: true,
  },

  // Rate Limiting
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10), // 15 min
    max: parseInt(process.env.RATE_LIMIT_MAX || '100', 10), // requests por ventana
  },

  // Logs
  logs: {
    level: process.env.LOG_LEVEL || 'info',
  },
};

/**
 * Validar configuración requerida
 */
function validateConfig() {
  const errors = [];

  if (config.jwt.secret.length < 32) {
    errors.push('JWT_SECRET debe tener al menos 32 caracteres');
  }

  if (config.server.env === 'production' && config.jwt.secret === 'super-secret-key-change-in-production-min-32-chars') {
    errors.push('JWT_SECRET debe cambiarse en producción');
  }

  if (!config.database.name) {
    errors.push('DB_NAME es requerido');
  }

  if (errors.length > 0) {
    console.error('Errores de configuracion:');
    errors.forEach((error) => console.error(`  - ${error}`));
    process.exit(1);
  }
}

// Validar al cargar
validateConfig();

module.exports = config;
