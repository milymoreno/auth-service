/**
 * Auth Middleware
 * Middleware para proteger rutas que requieren autenticación
 */

const TokenService = require('../../../domain/services/TokenService');
const config = require('../../config/config');

// Instanciar TokenService
const tokenService = new TokenService(config.jwt.secret, config.jwt.expiresIn);

/**
 * Middleware de autenticación
 * Verifica token JWT en header Authorization
 * Inyecta datos del usuario en req.user
 */
async function authMiddleware(req, res, next) {
  try {
    // Obtener token del header
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({
        success: false,
        error: 'Token no proporcionado',
        message: 'Header Authorization es requerido',
      });
    }

    // Verificar formato Bearer
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: 'Formato de token inválido',
        message: 'Usar formato: Authorization: Bearer <token>',
      });
    }

    // Extraer token
    const token = authHeader.substring(7);

    if (!token) {
      return res.status(401).json({
        success: false,
        error: 'Token vacío',
      });
    }

    // Verificar token
    let decoded;
    try {
      decoded = tokenService.verify(token);
    } catch (error) {
      return res.status(401).json({
        success: false,
        error: 'Token inválido o expirado',
        message: error.message,
      });
    }

    // Inyectar datos en request
    req.user = {
      id: decoded.sub,
      email: decoded.email,
    };

    req.token = token;

    next();
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: 'Error en autenticación',
      message: error.message,
    });
  }
}

module.exports = authMiddleware;
