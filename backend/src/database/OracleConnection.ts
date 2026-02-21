/**
 * Oracle connection adapter
 * Requirements: 5.3
 */

import * as oracledb from 'oracledb';
import { DatabaseConnection, DatabaseConfig, QueryResult, DatabaseTable, ColumnInfo } from './types';

export class OracleConnection implements DatabaseConnection {
  private pool: any = null;
  private config: DatabaseConfig;

  constructor(config: DatabaseConfig) {
    this.config = config;
  }

  async connect(): Promise<void> {
    this.pool = await oracledb.createPool({
      user: this.config.username,
      password: this.config.password,
      connectString: `${this.config.host}:${this.config.port}/${this.config.database}`,
      poolMin: 0,
      poolMax: this.config.poolSize,
      poolIncrement: 1,
    });

    // Test connection
    const connection = await this.pool.getConnection();
    await connection.close();
  }

  async disconnect(): Promise<void> {
    if (this.pool) {
      await this.pool.close(0);
      this.pool = null;
    }
  }

  async query(sql: string, params: any[]): Promise<QueryResult> {
    if (!this.pool) {
      throw new Error('Database connection not established');
    }

    const connection = await this.pool.getConnection();
    try {
      const startTime = Date.now();
      const result = await connection.execute(sql, params, {
        outFormat: oracledb.OUT_FORMAT_OBJECT,
      });
      const executionTime = Date.now() - startTime;

      const rows = result.rows as Record<string, any>[] || [];
      const columns = result.metaData?.map((meta: any) => meta.name) || [];

      return {
        columns,
        rows,
        rowCount: rows.length,
        executionTime,
      };
    } finally {
      await connection.close();
    }
  }

  async getTables(): Promise<DatabaseTable[]> {
    if (!this.pool) {
      throw new Error('Database connection not established');
    }

    const connection = await this.pool.getConnection();
    try {
      const result = await connection.execute(
        `SELECT 
          OWNER as "schema",
          TABLE_NAME as "name"
        FROM ALL_TABLES
        WHERE OWNER = USER
        ORDER BY TABLE_NAME`,
        [],
        { outFormat: oracledb.OUT_FORMAT_OBJECT }
      );

      const tables: DatabaseTable[] = [];
      const rows = result.rows as any[] || [];

      for (const row of rows) {
        const columns = await this.getTableSchema(row.name);
        tables.push({
          name: row.name,
          schema: row.schema,
          columns,
        });
      }

      return tables;
    } finally {
      await connection.close();
    }
  }

  async getTableSchema(tableName: string): Promise<ColumnInfo[]> {
    if (!this.pool) {
      throw new Error('Database connection not established');
    }

    const connection = await this.pool.getConnection();
    try {
      const result = await connection.execute(
        `SELECT 
          COLUMN_NAME as "name",
          DATA_TYPE as "type",
          NULLABLE as "nullable"
        FROM ALL_TAB_COLUMNS
        WHERE TABLE_NAME = :tableName AND OWNER = USER
        ORDER BY COLUMN_ID`,
        [tableName],
        { outFormat: oracledb.OUT_FORMAT_OBJECT }
      );

      const rows = result.rows as any[] || [];

      return rows.map(row => ({
        name: row.name,
        type: row.type,
        nullable: row.nullable === 'Y',
      }));
    } finally {
      await connection.close();
    }
  }
}
