/**
 * ValidateToken Use Case
 * Caso de uso: Validar token JWT y retornar datos del usuario
 * 
 * Usado por:
 * - Middleware de autenticación
 * - Otros microservicios que necesitan validar tokens
 */

class ValidateToken {
  /**
   * @param {TokenService} tokenService
   * @param {IUserRepository} userRepository
   */
  constructor(tokenService, userRepository) {
    this.tokenService = tokenService;
    this.userRepository = userRepository;
  }

  /**
   * Ejecutar caso de uso
   * @param {string} token - Token JWT
   * @returns {Promise<Object>} Datos del usuario si el token es válido
   */
  async execute(token) {
    // Validar entrada
    if (!token || typeof token !== 'string') {
      throw new Error('Token inválido');
    }

    // Verificar token
    let decoded;
    try {
      decoded = this.tokenService.verify(token);
    } catch (error) {
      throw new Error(`Token inválido: ${error.message}`);
    }

    // Extraer userId del token
    const userId = decoded.sub;

    // Verificar que el usuario aún existe
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new Error('Usuario no encontrado');
    }

    // Retornar datos públicos del usuario
    return {
      valid: true,
      user: user.toPublicObject(),
      token: {
        userId: decoded.sub,
        email: decoded.email,
        issuedAt: new Date(decoded.iat * 1000),
        expiresAt: new Date(decoded.exp * 1000),
      },
    };
  }

  /**
   * Validar token sin buscar usuario
   * Versión ligera para middleware
   */
  async validateTokenOnly(token) {
    if (!token || typeof token !== 'string') {
      throw new Error('Token inválido');
    }

    try {
      const decoded = this.tokenService.verify(token);
      return {
        valid: true,
        userId: decoded.sub,
        email: decoded.email,
      };
    } catch (error) {
      throw new Error(`Token inválido: ${error.message}`);
    }
  }
}

module.exports = ValidateToken;
