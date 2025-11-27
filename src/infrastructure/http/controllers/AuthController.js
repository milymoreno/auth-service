/**
 * AuthController - HTTP Layer (Adapter)
 * Controlador REST para operaciones de autenticación
 * 
 * Responsabilidad: Manejar HTTP requests/responses
 * - Parsear request body
 * - Llamar casos de uso
 * - Formatear respuestas HTTP
 * - Manejar errores HTTP
 */

class AuthController {
  /**
   * @param {RegisterUser} registerUserUseCase
   * @param {LoginUser} loginUserUseCase
   * @param {ValidateToken} validateTokenUseCase
   */
  constructor(registerUserUseCase, loginUserUseCase, validateTokenUseCase) {
    this.registerUserUseCase = registerUserUseCase;
    this.loginUserUseCase = loginUserUseCase;
    this.validateTokenUseCase = validateTokenUseCase;
  }

  /**
   * POST /api/auth/register
   * Registrar nuevo usuario
   */
  async register(req, res, next) {
    try {
      const { email, password, name } = req.body;

      const user = await this.registerUserUseCase.execute({
        email,
        password,
        name,
      });

      res.status(201).json({
        success: true,
        data: user,
        message: 'Usuario registrado exitosamente',
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/auth/login
   * Autenticar usuario
   */
  async login(req, res, next) {
    try {
      const { email, password } = req.body;

      const result = await this.loginUserUseCase.execute({
        email,
        password,
      });

      res.status(200).json({
        success: true,
        data: result,
        message: 'Login exitoso',
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/auth/validate
   * Validar token JWT
   */
  async validate(req, res, next) {
    try {
      // Token viene en header Authorization: Bearer <token>
      const authHeader = req.headers.authorization;

      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
          success: false,
          error: 'Token no proporcionado',
        });
      }

      const token = authHeader.substring(7); // Remover "Bearer "

      const result = await this.validateTokenUseCase.execute(token);

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/auth/me
   * Obtener usuario autenticado
   * Requiere middleware de autenticación
   */
  async getCurrentUser(req, res, next) {
    try {
      // req.user es inyectado por el middleware de autenticación
      res.status(200).json({
        success: true,
        data: req.user,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/auth/logout
   * Cerrar sesión (invalidar token)
   * 
   * Nota: Con JWT stateless, el logout es en el cliente
   * El servidor puede implementar blacklist de tokens si necesario
   */
  async logout(req, res, next) {
    try {
      // Por ahora, solo confirmamos el logout
      // El cliente debe eliminar el token
      res.status(200).json({
        success: true,
        message: 'Logout exitoso. Token debe ser eliminado del cliente.',
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = AuthController;
