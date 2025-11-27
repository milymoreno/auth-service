/**
 * PostgresUserRepository - Adapter (Infrastructure Layer)
 * Implementación concreta de IUserRepository usando PostgreSQL
 * 
 * Principios:
 * - Dependency Inversion: Implementa interface del dominio
 * - Liskov Substitution: Puede sustituir a IUserRepository
 * - Single Responsibility: Solo maneja persistencia en Postgres
 */

const User = require('../../domain/entities/User');

class PostgresUserRepository {
  /**
   * @param {Pool} pool - Pool de conexiones de PostgreSQL
   */
  constructor(pool) {
    this.pool = pool;
  }

  /**
   * Crear un nuevo usuario
   */
  async create(user) {
    const query = `
      INSERT INTO users (id, email, password, name, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;

    const values = [
      user.id,
      user.email,
      user.password,
      user.name,
      user.createdAt,
      user.updatedAt,
    ];

    try {
      const result = await this.pool.query(query, values);
      return this.mapRowToUser(result.rows[0]);
    } catch (error) {
      if (error.code === '23505') {
        // Unique violation
        throw new Error('El email ya está registrado');
      }
      throw new Error(`Error al crear usuario: ${error.message}`);
    }
  }

  /**
   * Buscar usuario por ID
   */
  async findById(id) {
    const query = 'SELECT * FROM users WHERE id = $1';

    try {
      const result = await this.pool.query(query, [id]);

      if (result.rows.length === 0) {
        return null;
      }

      return this.mapRowToUser(result.rows[0]);
    } catch (error) {
      throw new Error(`Error al buscar usuario por ID: ${error.message}`);
    }
  }

  /**
   * Buscar usuario por email
   */
  async findByEmail(email) {
    const query = 'SELECT * FROM users WHERE email = $1';

    try {
      const result = await this.pool.query(query, [email.toLowerCase()]);

      if (result.rows.length === 0) {
        return null;
      }

      return this.mapRowToUser(result.rows[0]);
    } catch (error) {
      throw new Error(`Error al buscar usuario por email: ${error.message}`);
    }
  }

  /**
   * Actualizar usuario
   */
  async update(id, updates) {
    const allowedFields = ['name', 'password', 'email'];
    const fields = Object.keys(updates).filter((key) =>
      allowedFields.includes(key)
    );

    if (fields.length === 0) {
      throw new Error('No hay campos válidos para actualizar');
    }

    // Construir query dinámicamente
    const setClause = fields
      .map((field, index) => `${field} = $${index + 2}`)
      .join(', ');

    const query = `
      UPDATE users
      SET ${setClause}, updated_at = $1
      WHERE id = $${fields.length + 2}
      RETURNING *
    `;

    const values = [new Date(), ...fields.map((field) => updates[field]), id];

    try {
      const result = await this.pool.query(query, values);

      if (result.rows.length === 0) {
        throw new Error('Usuario no encontrado');
      }

      return this.mapRowToUser(result.rows[0]);
    } catch (error) {
      if (error.code === '23505') {
        throw new Error('El email ya está en uso');
      }
      throw new Error(`Error al actualizar usuario: ${error.message}`);
    }
  }

  /**
   * Eliminar usuario
   */
  async delete(id) {
    const query = 'DELETE FROM users WHERE id = $1 RETURNING id';

    try {
      const result = await this.pool.query(query, [id]);
      return result.rows.length > 0;
    } catch (error) {
      throw new Error(`Error al eliminar usuario: ${error.message}`);
    }
  }

  /**
   * Verificar si existe un email
   */
  async emailExists(email) {
    const query = 'SELECT EXISTS(SELECT 1 FROM users WHERE email = $1)';

    try {
      const result = await this.pool.query(query, [email.toLowerCase()]);
      return result.rows[0].exists;
    } catch (error) {
      throw new Error(`Error al verificar email: ${error.message}`);
    }
  }

  /**
   * Mapear fila de BD a entidad User
   * Conversión de snake_case a camelCase
   */
  mapRowToUser(row) {
    return User.fromObject({
      id: row.id,
      email: row.email,
      password: row.password,
      name: row.name,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    });
  }

  /**
   * Inicializar tabla de usuarios
   * Ejecutar en setup inicial
   */
  async initTable() {
    const query = `
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        name VARCHAR(100) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
    `;

    try {
      await this.pool.query(query);
    } catch (error) {
      throw new Error(`Error al inicializar tabla users: ${error.message}`);
    }
  }
}

module.exports = PostgresUserRepository;
