/**
 * PostgreSQL connection adapter
 * Requirements: 5.1
 */

import { Pool, PoolClient } from 'pg';
import { DatabaseConnection, DatabaseConfig, QueryResult, DatabaseTable, ColumnInfo } from './types';

export class PostgresConnection implements DatabaseConnection {
  private pool: Pool | null = null;
  private config: DatabaseConfig;

  constructor(config: DatabaseConfig) {
    this.config = config;
  }

  async connect(): Promise<void> {
    this.pool = new Pool({
      host: this.config.host,
      port: this.config.port,
      database: this.config.database,
      user: this.config.username,
      password: this.config.password,
      max: this.config.poolSize,
    });

    // Test connection
    const client = await this.pool.connect();
    client.release();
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
    const result = await this.pool.query(sql, params);
    const executionTime = Date.now() - startTime;

    return {
      columns: result.fields.map(field => field.name),
      rows: result.rows,
      rowCount: result.rowCount || 0,
      executionTime,
    };
  }

  async getTables(): Promise<DatabaseTable[]> {
    if (!this.pool) {
      throw new Error('Database connection not established');
    }

    const result = await this.pool.query(`
      SELECT 
        table_schema as schema,
        table_name as name
      FROM information_schema.tables
      WHERE table_schema NOT IN ('pg_catalog', 'information_schema')
      ORDER BY table_schema, table_name
    `);

    const tables: DatabaseTable[] = [];
    for (const row of result.rows) {
      const columns = await this.getTableSchema(row.name);
      tables.push({
        name: row.name,
        schema: row.schema,
        columns,
      });
    }

    return tables;
  }

  async getTableSchema(tableName: string): Promise<ColumnInfo[]> {
    if (!this.pool) {
      throw new Error('Database connection not established');
    }

    const result = await this.pool.query(`
      SELECT 
        column_name as name,
        data_type as type,
        is_nullable as nullable
      FROM information_schema.columns
      WHERE table_name = $1
      ORDER BY ordinal_position
    `, [tableName]);

    return result.rows.map(row => ({
      name: row.name,
      type: row.type,
      nullable: row.nullable === 'YES',
    }));
  }
}
