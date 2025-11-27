/**
 * Database Connection - PostgreSQL Pool
 * Configuración de conexión a base de datos
 * 
 * Patrón Singleton para pool de conexiones
 */

const { Pool } = require('pg');
const config = require('../config/config');

class DatabaseConnection {
  constructor() {
    if (!DatabaseConnection.instance) {
      this.pool = new Pool({
        host: config.database.host,
        port: config.database.port,
        database: config.database.name,
        user: config.database.user,
        password: config.database.password,
        max: 20, // Máximo de conexiones en el pool
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 2000,
      });

      // Manejar errores del pool
      this.pool.on('error', (err) => {
        console.error('Error inesperado en el pool de PostgreSQL:', err);
      });

      DatabaseConnection.instance = this;
    }

    return DatabaseConnection.instance;
  }

  /**
   * Obtener pool de conexiones
   */
  getPool() {
    return this.pool;
  }

  /**
   * Probar conexión
   */
  async testConnection() {
    try {
      const client = await this.pool.connect();
      const result = await client.query('SELECT NOW()');
      client.release();
      console.log('Conexion a PostgreSQL exitosa:', result.rows[0].now);
      return true;
    } catch (error) {
      console.error('Error al conectar a PostgreSQL:', error.message);
      return false;
    }
  }

  /**
   * Cerrar todas las conexiones
   */
  async close() {
    try {
      await this.pool.end();
      console.log('Pool de conexiones cerrado');
    } catch (error) {
      console.error('Error al cerrar pool:', error);
    }
  }

  /**
   * Ejecutar query con manejo de errores
   */
  async query(text, params) {
    const start = Date.now();
    try {
      const result = await this.pool.query(text, params);
      const duration = Date.now() - start;
      console.log('Query ejecutada:', { text, duration, rows: result.rowCount });
      return result;
    } catch (error) {
      console.error('Error en query:', { text, error: error.message });
      throw error;
    }
  }

  /**
   * Obtener cliente para transacciones
   */
  async getClient() {
    return await this.pool.connect();
  }
}

// Exportar instancia singleton
const instance = new DatabaseConnection();
Object.freeze(instance);

module.exports = instance;
