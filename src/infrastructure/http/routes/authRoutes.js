/**
 * Auth Routes
 * Define las rutas HTTP para autenticación
 * 
 * @swagger
 * tags:
 *   name: Authentication
 *   description: Gestión de autenticación y autorización
 */

const express = require('express');
const router = express.Router();

// Middlewares
const { validateRegistration, validateLogin } = require('../middlewares/validation');
const authMiddleware = require('../middlewares/authMiddleware');

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Registrar un nuevo usuario
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RegisterRequest'
 *     responses:
 *       201:
 *         description: Usuario registrado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthResponse'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       409:
 *         description: El email ya está registrado
 *       500:
 *         $ref: '#/components/responses/ServerError'
 * 
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Iniciar sesión
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LoginRequest'
 *     responses:
 *       200:
 *         description: Login exitoso
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthResponse'
 *       401:
 *         description: Credenciales inválidas
 *       500:
 *         $ref: '#/components/responses/ServerError'
 * 
 * @swagger
 * /api/auth/validate:
 *   get:
 *     summary: Validar token JWT
 *     tags: [Authentication]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Token válido
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 * 
 * @swagger
 * /api/auth/me:
 *   get:
 *     summary: Obtener información del usuario autenticado
 *     tags: [Authentication]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Información del usuario
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 * 
 * @swagger
 * /api/auth/logout:
 *   post:
 *     summary: Cerrar sesión
 *     tags: [Authentication]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Sesión cerrada exitosamente
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */

/**
 * Configurar rutas
 * @param {AuthController} authController
 */
function setupAuthRoutes(authController) {
  /**
   * POST /api/auth/register
   * Registro de usuario
   * Body: { email, password, name }
   */
  router.post(
    '/register',
    validateRegistration,
    (req, res, next) => authController.register(req, res, next)
  );

  /**
   * POST /api/auth/login
   * Autenticación de usuario
   * Body: { email, password }
   */
  router.post(
    '/login',
    validateLogin,
    (req, res, next) => authController.login(req, res, next)
  );

  /**
   * GET /api/auth/validate
   * Validar token JWT
   * Headers: Authorization: Bearer <token>
   */
  router.get(
    '/validate',
    (req, res, next) => authController.validate(req, res, next)
  );

  /**
   * GET /api/auth/me
   * Obtener usuario autenticado
   * Requiere autenticación
   */
  router.get(
    '/me',
    authMiddleware,
    (req, res, next) => authController.getCurrentUser(req, res, next)
  );

  /**
   * POST /api/auth/logout
   * Cerrar sesión
   * Requiere autenticación
   */
  router.post(
    '/logout',
    authMiddleware,
    (req, res, next) => authController.logout(req, res, next)
  );

  return router;
}

module.exports = setupAuthRoutes;
