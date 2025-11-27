/**
 * Auth Service - Main Server
 * Entry point del microservicio de autenticación
 * 
 * Arquitectura:
 * - Inyección de dependencias manual (DI Container simple)
 * - Separación de capas: Domain -> Application -> Infrastructure
 */

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const swaggerUi = require('swagger-ui-express');

// Config
const config = require('./infrastructure/config/config');
const swaggerSpec = require('./infrastructure/config/swagger');

// Database
const dbConnection = require('./infrastructure/database/connection');
const PostgresUserRepository = require('./infrastructure/database/PostgresUserRepository');

// Domain Services
const PasswordService = require('./domain/services/PasswordService');
const TokenService = require('./domain/services/TokenService');

// Use Cases
const RegisterUser = require('./application/use-cases/RegisterUser');
const LoginUser = require('./application/use-cases/LoginUser');
const ValidateToken = require('./application/use-cases/ValidateToken');

// HTTP Layer
const AuthController = require('./infrastructure/http/controllers/AuthController');
const setupAuthRoutes = require('./infrastructure/http/routes/authRoutes');
const { errorHandler, notFoundHandler } = require('./infrastructure/http/middlewares/errorHandler');

/**
 * Dependency Injection Container (Simple)
 * Construye todas las dependencias en el orden correcto
 */
function buildDependencies() {
  // 1. Infrastructure - Database
  const pool = dbConnection.getPool();
  const userRepository = new PostgresUserRepository(pool);

  // 2. Domain Services
  const passwordService = new PasswordService(config.bcrypt.saltRounds);
  const tokenService = new TokenService(config.jwt.secret, config.jwt.expiresIn);

  // 3. Application - Use Cases
  const registerUserUseCase = new RegisterUser(userRepository, passwordService);
  const loginUserUseCase = new LoginUser(userRepository, passwordService, tokenService);
  const validateTokenUseCase = new ValidateToken(tokenService, userRepository);

  // 4. Infrastructure - HTTP Controllers
  const authController = new AuthController(
    registerUserUseCase,
    loginUserUseCase,
    validateTokenUseCase
  );

  return {
    userRepository,
    authController,
  };
}

/**
 * Configurar Express App
 */
function createApp() {
  const app = express();

  // Middlewares globales
  app.use(helmet()); // Security headers
  app.use(cors(config.cors)); // CORS
  app.use(express.json()); // Parse JSON
  app.use(express.urlencoded({ extended: true })); // Parse URL-encoded
  app.use(morgan('dev')); // Logs HTTP

  // Swagger UI
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'Auth Service API Documentation'
  }));

  // Swagger JSON
  app.get('/api-docs.json', (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(swaggerSpec);
  });

  // Health check
  app.get('/health', (req, res) => {
    res.status(200).json({
      status: 'UP',
      service: 'auth-service',
      timestamp: new Date().toISOString(),
    });
  });

  // Build dependencies
  const { authController } = buildDependencies();

  // Routes
  app.use('/api/auth', setupAuthRoutes(authController));

  // 404 Handler
  app.use(notFoundHandler);

  // Error Handler (debe ser el último)
  app.use(errorHandler);

  return app;
}

/**
 * Inicializar servidor
 */
async function startServer() {
  try {
    console.log('Iniciando Auth Service...');

    // Test database connection
    const isConnected = await dbConnection.testConnection();
    if (!isConnected) {
      throw new Error('No se pudo conectar a la base de datos');
    }

    // Initialize database tables
    const pool = dbConnection.getPool();
    const userRepository = new PostgresUserRepository(pool);
    await userRepository.initTable();
    console.log('Tablas de base de datos inicializadas');

    // Create Express app
    const app = createApp();

    // Start server
    const server = app.listen(config.server.port, () => {
      console.log(`Auth Service corriendo en http://${config.server.host}:${config.server.port}`);
      console.log(`Entorno: ${config.server.env}`);
    });

    // Graceful shutdown
    process.on('SIGTERM', async () => {
      console.log('SIGTERM recibido, cerrando servidor...');
      server.close(async () => {
        await dbConnection.close();
        console.log('Servidor cerrado');
        process.exit(0);
      });
    });

    process.on('SIGINT', async () => {
      console.log('\nSIGINT recibido, cerrando servidor...');
      server.close(async () => {
        await dbConnection.close();
        console.log('Servidor cerrado');
        process.exit(0);
      });
    });
  } catch (error) {
    console.error('Error al iniciar servidor:', error);
    process.exit(1);
  }
}

// Start server if executed directly
if (require.main === module) {
  startServer();
}

module.exports = { createApp, startServer, buildDependencies };
