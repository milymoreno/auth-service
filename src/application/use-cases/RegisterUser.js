/**
 * RegisterUser Use Case
 * Caso de uso: Registrar un nuevo usuario en el sistema
 * 
 * Principios SOLID aplicados:
 * - Single Responsibility: Solo maneja el registro de usuarios
 * - Dependency Inversion: Depende de IUserRepository (abstracción)
 * - Open/Closed: Extensible sin modificar (puedes cambiar el repositorio)
 */

const { v4: uuidv4 } = require('uuid');
const User = require('../../domain/entities/User');

class RegisterUser {
  /**
   * @param {IUserRepository} userRepository - Repositorio de usuarios
   * @param {PasswordService} passwordService - Servicio de passwords
   */
  constructor(userRepository, passwordService) {
    this.userRepository = userRepository;
    this.passwordService = passwordService;
  }

  /**
   * Ejecutar caso de uso
   * @param {Object} userData - Datos del usuario
   * @param {string} userData.email - Email del usuario
   * @param {string} userData.password - Password en texto plano
   * @param {string} userData.name - Nombre del usuario
   * @returns {Promise<User>} Usuario registrado (sin password)
   */
  async execute(userData) {
    // Validar datos de entrada
    this.validateInput(userData);

    // Verificar que el email no exista
    const emailExists = await this.userRepository.emailExists(userData.email);
    if (emailExists) {
      throw new Error('El email ya está registrado');
    }

    // Validar fortaleza del password (regla de negocio)
    const passwordValidation = this.passwordService.validateStrength(userData.password);
    if (!passwordValidation.isValid) {
      throw new Error(`Password débil: ${passwordValidation.errors.join(', ')}`);
    }

    // Hashear password
    const hashedPassword = await this.passwordService.hash(userData.password);

    // Crear entidad User (el dominio valida sus propias reglas)
    const user = new User(
      uuidv4(),
      userData.email.toLowerCase().trim(),
      hashedPassword,
      userData.name.trim(),
      new Date(),
      new Date()
    );

    // Persistir en el repositorio
    const savedUser = await this.userRepository.create(user);

    // Retornar sin password (DTO público)
    return savedUser.toPublicObject();
  }

  /**
   * Validar datos de entrada del caso de uso
   * Validaciones de aplicación, no de dominio
   */
  validateInput(userData) {
    if (!userData) {
      throw new Error('Datos de usuario requeridos');
    }

    if (!userData.email) {
      throw new Error('Email es requerido');
    }

    if (!userData.password) {
      throw new Error('Password es requerido');
    }

    if (!userData.name) {
      throw new Error('Nombre es requerido');
    }

    // Sanitizar email
    if (typeof userData.email !== 'string') {
      throw new Error('Email debe ser texto');
    }

    // Sanitizar name
    if (typeof userData.name !== 'string') {
      throw new Error('Nombre debe ser texto');
    }
  }
}

module.exports = RegisterUser;
