/**
 * IUserRepository - Port (Interface)
 * Define el contrato que debe cumplir cualquier implementación del repositorio
 * 
 * Principios aplicados:
 * - Dependency Inversion: El dominio define la interface, no la implementación
 * - Interface Segregation: Interface específica para operaciones de User
 */

class IUserRepository {
  /**
   * Crear un nuevo usuario
   * @param {User} user - Entidad User del dominio
   * @returns {Promise<User>} Usuario creado
   */
  async create(user) {
    throw new Error('Method create() must be implemented');
  }

  /**
   * Buscar usuario por ID
   * @param {string} id - UUID del usuario
   * @returns {Promise<User|null>} Usuario encontrado o null
   */
  async findById(id) {
    throw new Error('Method findById() must be implemented');
  }

  /**
   * Buscar usuario por email
   * @param {string} email - Email del usuario
   * @returns {Promise<User|null>} Usuario encontrado o null
   */
  async findByEmail(email) {
    throw new Error('Method findByEmail() must be implemented');
  }

  /**
   * Actualizar un usuario existente
   * @param {string} id - UUID del usuario
   * @param {Object} updates - Campos a actualizar
   * @returns {Promise<User>} Usuario actualizado
   */
  async update(id, updates) {
    throw new Error('Method update() must be implemented');
  }

  /**
   * Eliminar un usuario
   * @param {string} id - UUID del usuario
   * @returns {Promise<boolean>} true si se eliminó
   */
  async delete(id) {
    throw new Error('Method delete() must be implemented');
  }

  /**
   * Verificar si existe un email
   * @param {string} email - Email a verificar
   * @returns {Promise<boolean>} true si existe
   */
  async emailExists(email) {
    throw new Error('Method emailExists() must be implemented');
  }
}

module.exports = IUserRepository;
