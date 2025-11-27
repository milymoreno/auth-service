/**
 * TokenService - Domain Service
 * Servicio de dominio para generación y validación de JWT
 * 
 * Nota: Aunque JWT es técnico, la lógica de tokens es parte del dominio
 * porque define CÓMO se autentica un usuario (regla de negocio)
 */

const jwt = require('jsonwebtoken');

class TokenService {
  constructor(secret, expiresIn = '24h') {
    if (!secret || secret.length < 32) {
      throw new Error('JWT secret debe tener al menos 32 caracteres');
    }

    this.secret = secret;
    this.expiresIn = expiresIn;
  }

  /**
   * Generar token JWT
   * @param {Object} payload - Datos a incluir en el token
   * @param {string} payload.userId - ID del usuario
   * @param {string} payload.email - Email del usuario
   * @returns {string} Token JWT
   */
  generate(payload) {
    if (!payload.userId || !payload.email) {
      throw new Error('userId y email son requeridos para generar token');
    }

    return jwt.sign(
      {
        sub: payload.userId, // Subject: ID del usuario
        email: payload.email,
        iat: Math.floor(Date.now() / 1000), // Issued at
      },
      this.secret,
      {
        expiresIn: this.expiresIn,
        issuer: 'auth-service',
        audience: 'tasks-app',
      }
    );
  }

  /**
   * Verificar y decodificar token
   * @param {string} token - Token JWT
   * @returns {Object} Payload decodificado
   */
  verify(token) {
    if (!token) {
      throw new Error('Token es requerido');
    }

    try {
      return jwt.verify(token, this.secret, {
        issuer: 'auth-service',
        audience: 'tasks-app',
      });
    } catch (error) {
      if (error.name === 'TokenExpiredError') {
        throw new Error('Token expirado');
      }
      if (error.name === 'JsonWebTokenError') {
        throw new Error('Token inválido');
      }
      throw error;
    }
  }

  /**
   * Decodificar token sin verificar
   * Útil para debugging o logs
   */
  decode(token) {
    return jwt.decode(token);
  }

  /**
   * Extraer userId del token
   * @param {string} token - Token JWT
   * @returns {string} User ID
   */
  extractUserId(token) {
    const decoded = this.verify(token);
    return decoded.sub;
  }

  /**
   * Verificar si un token está próximo a expirar
   * @param {string} token - Token JWT
   * @param {number} thresholdMinutes - Minutos antes de expirar
   * @returns {boolean} true si está próximo a expirar
   */
  isExpiringSoon(token, thresholdMinutes = 30) {
    try {
      const decoded = this.verify(token);
      const expiresAt = decoded.exp * 1000; // Convertir a milliseconds
      const thresholdTime = Date.now() + thresholdMinutes * 60 * 1000;
      
      return expiresAt < thresholdTime;
    } catch (error) {
      return true; // Si falla la verificación, considerar como expirando
    }
  }
}

module.exports = TokenService;
