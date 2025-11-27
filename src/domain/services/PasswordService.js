/**
 * PasswordService - Domain Service
 * Servicio de dominio para operaciones relacionadas con passwords
 * 
 * Domain Service vs Entity Method:
 * - Usamos servicio cuando la operación no pertenece naturalmente a una entidad
 * - El hashing es responsabilidad técnica, no lógica de negocio pura
 */

const bcrypt = require('bcrypt');

class PasswordService {
  constructor(saltRounds = 10) {
    this.saltRounds = saltRounds;
  }

  /**
   * Hashear password
   * @param {string} plainPassword - Password en texto plano
   * @returns {Promise<string>} Password hasheado
   */
  async hash(plainPassword) {
    if (!plainPassword || plainPassword.length < 6) {
      throw new Error('Password debe tener al menos 6 caracteres');
    }

    return await bcrypt.hash(plainPassword, this.saltRounds);
  }

  /**
   * Comparar password plano con hash
   * @param {string} plainPassword - Password en texto plano
   * @param {string} hashedPassword - Password hasheado
   * @returns {Promise<boolean>} true si coinciden
   */
  async compare(plainPassword, hashedPassword) {
    if (!plainPassword || !hashedPassword) {
      return false;
    }

    return await bcrypt.compare(plainPassword, hashedPassword);
  }

  /**
   * Validar fortaleza del password
   * Regla de negocio: passwords seguros
   */
  validateStrength(password) {
    const minLength = 8;
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumbers = /\d/.test(password);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);

    const errors = [];

    if (password.length < minLength) {
      errors.push(`Password debe tener al menos ${minLength} caracteres`);
    }

    if (!hasUpperCase) {
      errors.push('Password debe contener al menos una mayúscula');
    }

    if (!hasLowerCase) {
      errors.push('Password debe contener al menos una minúscula');
    }

    if (!hasNumbers) {
      errors.push('Password debe contener al menos un número');
    }

    if (!hasSpecialChar) {
      errors.push('Password debe contener al menos un carácter especial');
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }
}

module.exports = PasswordService;
