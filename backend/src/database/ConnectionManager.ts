/**
 * Connection Manager for managing database connections
 * Requirements: 5.5
 */

import { DatabaseConnection, DatabaseConfig, ConnectionManager as IConnectionManager } from './types';
import { PostgresConnection } from './PostgresConnection';
import { MySQLConnection } from './MySQLConnection';
import { MSSQLConnection } from './MSSQLConnection';
import { OracleConnection } from './OracleConnection';
import * as fs from 'fs';
import * as path from 'path';

interface DatabaseConfigFile {
  default: string;
  connections: Record<string, DatabaseConfig>;
}

export class ConnectionManager implements IConnectionManager {
  private connections: Map<string, DatabaseConnection> = new Map();
  private defaultConnection: DatabaseConnection | null = null;
  private configPath: string;

  constructor(configPath?: string) {
    this.configPath = configPath || path.join(process.cwd(), 'config', 'database.json');
  }

  /**
   * Load default database connection from configuration file or environment variables
   */
  async loadDefaultConnection(): Promise<void> {
    try {
      // Try to load from config file first
      if (fs.existsSync(this.configPath)) {
        const configData = fs.readFileSync(this.configPath, 'utf-8');
        const config: DatabaseConfigFile = JSON.parse(configData);

        if (!config.default || !config.connections[config.default]) {
          throw new Error(`Default connection '${config.default}' not found in configuration`);
        }

        const defaultConfig = config.connections[config.default];
        this.defaultConnection = await this.createConnection(defaultConfig);
        this.connections.set(config.default, this.defaultConnection);
      } else {
        // Fall back to environment variables
        console.log('Loading database configuration from environment variables');
        const defaultDb = process.env.DEFAULT_DB || 'postgres-main';
        
        // Load PostgreSQL config from environment
        const config: DatabaseConfig = {
          type: 'postgres',
          host: process.env.POSTGRES_HOST || 'localhost',
          port: parseInt(process.env.POSTGRES_PORT || '5432'),
          database: process.env.POSTGRES_DATABASE || 'postgres',
          username: process.env.POSTGRES_USERNAME || 'postgres',
          password: process.env.POSTGRES_PASSWORD || '',
          schema: process.env.POSTGRES_SCHEMA || 'public',
          poolSize: parseInt(process.env.POSTGRES_POOL_SIZE || '10'),
        };

        this.defaultConnection = await this.createConnection(config);
        this.connections.set(defaultDb, this.defaultConnection);
        console.log(`Connected to PostgreSQL database: ${config.database}`);
      }
    } catch (error) {
      console.error('Failed to load default connection:', error);
      throw error;
    }
  }

  /**
   * Get a connection by type or return the default connection
   */
  getConnection(type?: string): DatabaseConnection {
    if (!type && this.defaultConnection) {
      return this.defaultConnection;
    }

    if (type && this.connections.has(type)) {
      return this.connections.get(type)!;
    }

    throw new Error(`Connection '${type}' not found`);
  }

  /**
   * Create a new database connection based on configuration
   */
  async createConnection(config: DatabaseConfig): Promise<DatabaseConnection> {
    let connection: DatabaseConnection;

    switch (config.type) {
      case 'postgres':
        connection = new PostgresConnection(config);
        break;
      case 'mysql':
        connection = new MySQLConnection(config);
        break;
      case 'mssql':
        connection = new MSSQLConnection(config);
        break;
      case 'oracle':
        connection = new OracleConnection(config);
        break;
      default:
        throw new Error(`Unsupported database type: ${config.type}`);
    }

    await connection.connect();
    return connection;
  }

  /**
   * Close all active connections
   */
  async closeAll(): Promise<void> {
    const closePromises = Array.from(this.connections.values()).map(conn => conn.disconnect());
    await Promise.all(closePromises);
    this.connections.clear();
    this.defaultConnection = null;
  }
}
