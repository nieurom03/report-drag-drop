/**
 * MySQL connection adapter
 * Requirements: 5.2
 */

import mysql from 'mysql2/promise';
import { DatabaseConnection, DatabaseConfig, QueryResult, DatabaseTable, ColumnInfo } from './types';

export class MySQLConnection implements DatabaseConnection {
  private pool: mysql.Pool | null = null;
  private config: DatabaseConfig;

  constructor(config: DatabaseConfig) {
    this.config = config;
  }

  async connect(): Promise<void> {
    this.pool = mysql.createPool({
      host: this.config.host,
      port: this.config.port,
      database: this.config.database,
      user: this.config.username,
      password: this.config.password,
      connectionLimit: this.config.poolSize,
      waitForConnections: true,
    });

    // Test connection
    const connection = await this.pool.getConnection();
    connection.release();
  }

  async disconnect(): Promise<void> {
    if (this.pool) {
      await this.pool.end();
      this.pool = null;
    }
  }

  async query(sql: string, params: any[]): Promise<QueryResult> {
    if (!this.pool) {
      throw new Error('Database connection not established');
    }

    const startTime = Date.now();
    const [rows, fields] = await this.pool.query(sql, params);
    const executionTime = Date.now() - startTime;

    const rowsArray = Array.isArray(rows) ? rows : [];

    return {
      columns: fields.map(field => field.name),
      rows: rowsArray,
      rowCount: rowsArray.length,
      executionTime,
    };
  }

  async getTables(): Promise<DatabaseTable[]> {
    if (!this.pool) {
      throw new Error('Database connection not established');
    }

    const [rows] = await this.pool.query(`
      SELECT 
        TABLE_SCHEMA as \`schema\`,
        TABLE_NAME as name
      FROM information_schema.TABLES
      WHERE TABLE_SCHEMA = DATABASE()
      ORDER BY TABLE_NAME
    `);

    const tables: DatabaseTable[] = [];
    const rowsArray = Array.isArray(rows) ? rows : [];
    
    for (const row of rowsArray) {
      const columns = await this.getTableSchema((row as any).name);
      tables.push({
        name: (row as any).name,
        schema: (row as any).schema,
        columns,
      });
    }

    return tables;
  }

  async getTableSchema(tableName: string): Promise<ColumnInfo[]> {
    if (!this.pool) {
      throw new Error('Database connection not established');
    }

    const [rows] = await this.pool.query(`
      SELECT 
        COLUMN_NAME as name,
        DATA_TYPE as type,
        IS_NULLABLE as nullable
      FROM information_schema.COLUMNS
      WHERE TABLE_NAME = ? AND TABLE_SCHEMA = DATABASE()
      ORDER BY ORDINAL_POSITION
    `, [tableName]);

    const rowsArray = Array.isArray(rows) ? rows : [];

    return rowsArray.map((row: any) => ({
      name: row.name,
      type: row.type,
      nullable: row.nullable === 'YES',
    }));
  }
}
