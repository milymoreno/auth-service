/**
 * User Entity - Domain Layer
 * Representa la entidad de negocio Usuario
 * No depende de frameworks ni infraestructura
 */

class User {
  /**
   * @param {string} id - UUID del usuario
   * @param {string} email - Email único del usuario
   * @param {string} password - Password hasheado
   * @param {string} name - Nombre completo del usuario
   * @param {Date} createdAt - Fecha de creación
   * @param {Date} updatedAt - Fecha de última actualización
   */
  constructor(id, email, password, name, createdAt, updatedAt) {
    this.id = id;
    this.email = email;
    this.password = password;
    this.name = name;
    this.createdAt = createdAt || new Date();
    this.updatedAt = updatedAt || new Date();

    this.validate();
  }

  /**
   * Validar invariantes del dominio
   * Reglas de negocio que SIEMPRE deben cumplirse
   */
  validate() {
    if (!this.email || !this.isValidEmail(this.email)) {
      throw new Error('Email inválido');
    }

    if (!this.password || this.password.length < 6) {
      throw new Error('Password debe tener al menos 6 caracteres');
    }

    if (!this.name || this.name.trim().length === 0) {
      throw new Error('Nombre es requerido');
    }

    if (this.name.length > 100) {
      throw new Error('Nombre no puede exceder 100 caracteres');
    }
  }

  /**
   * Value Object para validar formato de email
   */
  isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * Método de dominio: actualizar nombre
   */
  updateName(newName) {
    if (!newName || newName.trim().length === 0) {
      throw new Error('Nombre no puede estar vacío');
    }
    
    this.name = newName.trim();
    this.updatedAt = new Date();
  }

  /**
   * Método de dominio: actualizar password
   */
  updatePassword(hashedPassword) {
    if (!hashedPassword || hashedPassword.length < 6) {
      throw new Error('Password hasheado inválido');
    }
    
    this.password = hashedPassword;
    this.updatedAt = new Date();
  }

  /**
   * Convertir a objeto simple (para persistencia)
   * Útil para pasar a repositorio
   */
  toObject() {
    return {
      id: this.id,
      email: this.email,
      password: this.password,
      name: this.name,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }

  /**
   * Crear instancia desde objeto plano
   * Factory method para reconstruir desde DB
   */
  static fromObject(obj) {
    return new User(
      obj.id,
      obj.email,
      obj.password,
      obj.name,
      obj.createdAt,
      obj.updatedAt
    );
  }

  /**
   * Convertir a DTO (sin password)
   * Para exponer en API sin datos sensibles
   */
  toPublicObject() {
    return {
      id: this.id,
      email: this.email,
      name: this.name,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }
}

module.exports = User;
