/**
 * LoginUser Use Case
 * Caso de uso: Autenticar usuario y generar token JWT
 * 
 * Principios SOLID:
 * - Single Responsibility: Solo autentica usuarios
 * - Dependency Inversion: Depende de abstracciones (repositorio, servicios)
 */

class LoginUser {
  /**
   * @param {IUserRepository} userRepository
   * @param {PasswordService} passwordService
   * @param {TokenService} tokenService
   */
  constructor(userRepository, passwordService, tokenService) {
    this.userRepository = userRepository;
    this.passwordService = passwordService;
    this.tokenService = tokenService;
  }

  /**
   * Ejecutar caso de uso
   * @param {Object} credentials - Credenciales
   * @param {string} credentials.email - Email del usuario
   * @param {string} credentials.password - Password en texto plano
   * @returns {Promise<Object>} Token y datos del usuario
   */
  async execute(credentials) {
    // Validar entrada
    this.validateInput(credentials);

    // Buscar usuario por email
    const user = await this.userRepository.findByEmail(
      credentials.email.toLowerCase().trim()
    );

    if (!user) {
      throw new Error('Credenciales inválidas');
    }

    // Comparar passwords
    const isPasswordValid = await this.passwordService.compare(
      credentials.password,
      user.password
    );

    if (!isPasswordValid) {
      throw new Error('Credenciales inválidas');
    }

    // Generar token JWT
    const token = this.tokenService.generate({
      userId: user.id,
      email: user.email,
    });

    // Retornar token y datos públicos del usuario
    return {
      token,
      user: user.toPublicObject(),
    };
  }

  /**
   * Validar datos de entrada
   */
  validateInput(credentials) {
    if (!credentials) {
      throw new Error('Credenciales requeridas');
    }

    if (!credentials.email || typeof credentials.email !== 'string') {
      throw new Error('Email inválido');
    }

    if (!credentials.password || typeof credentials.password !== 'string') {
      throw new Error('Password inválido');
    }
  }
}

module.exports = LoginUser;
