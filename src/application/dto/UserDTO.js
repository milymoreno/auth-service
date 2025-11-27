/**
 * UserDTO - Data Transfer Object
 * Objeto para transferir datos entre capas
 * 
 * Propósito:
 * - Desacoplar representación externa de entidades internas
 * - Controlar qué datos se exponen en la API
 * - Transformar datos para diferentes contextos
 */

class UserDTO {
  /**
   * Crear DTO público desde entidad User
   * Sin información sensible (password)
   */
  static toPublic(user) {
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  /**
   * Crear DTO para registro
   * Validar datos antes de crear entidad
   */
  static forRegistration(data) {
    return {
      email: data.email?.trim().toLowerCase(),
      password: data.password,
      name: data.name?.trim(),
    };
  }

  /**
   * Crear DTO para login
   */
  static forLogin(data) {
    return {
      email: data.email?.trim().toLowerCase(),
      password: data.password,
    };
  }

  /**
   * Crear DTO para respuesta de autenticación
   */
  static authResponse(user, token) {
    return {
      token,
      user: this.toPublic(user),
    };
  }

  /**
   * Crear DTO mínimo (solo ID y email)
   * Para referencias en otros microservicios
   */
  static toMinimal(user) {
    return {
      id: user.id,
      email: user.email,
    };
  }

  /**
   * Lista de usuarios (para admin)
   */
  static toList(users) {
    return users.map((user) => this.toPublic(user));
  }
}

module.exports = UserDTO;
