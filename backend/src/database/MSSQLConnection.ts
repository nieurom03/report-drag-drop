/**
 * MSSQL connection adapter
 * Requirements: 5.4
 */

import * as sql from 'mssql';
import { DatabaseConnection, DatabaseConfig, QueryResult, DatabaseTable, ColumnInfo } from './types';

export class MSSQLConnection implements DatabaseConnection {
  private pool: any = null;
  private config: DatabaseConfig;

  constructor(config: DatabaseConfig) {
    this.config = config;
  }

  async connect(): Promise<void> {
    const poolConfig: any = {
      server: this.config.host,
      port: this.config.port,
      database: this.config.database,
      user: this.config.username,
      password: this.config.password,
      pool: {
        max: this.config.poolSize,
        min: 0,
        idleTimeoutMillis: 30000,
      },
      options: {
        encrypt: false,
        trustServerCertificate: true,
      },
    };

    this.pool = await new sql.ConnectionPool(poolConfig).connect();
  }

  async disconnect(): Promise<void> {
    if (this.pool) {
      await this.pool.close();
      this.pool = null;
    }
  }

  async query(sqlQuery: string, params: any[]): Promise<QueryResult> {
    if (!this.pool) {
      throw new Error('Database connection not established');
    }

    const startTime = Date.now();
    const request = this.pool.request();
    
    // Bind parameters
    params.forEach((param, index) => {
      request.input(`param${index}`, param);
    });

    const result = await request.query(sqlQuery);
    const executionTime = Date.now() - startTime;

    return {
      columns: result.recordset.columns ? Object.keys(result.recordset.columns) : [],
      rows: result.recordset,
      rowCount: result.recordset.length,
      executionTime,
    };
  }

  async getTables(): Promise<DatabaseTable[]> {
    if (!this.pool) {
      throw new Error('Database connection not established');
    }

    const result = await this.pool.request().query(`
      SELECT 
        TABLE_SCHEMA as [schema],
        TABLE_NAME as name
      FROM INFORMATION_SCHEMA.TABLES
      WHERE TABLE_TYPE = 'BASE TABLE'
      ORDER BY TABLE_SCHEMA, TABLE_NAME
    `);

    const tables: DatabaseTable[] = [];
    for (const row of result.recordset) {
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

    const result = await this.pool.request()
      .input('tableName', sql.VarChar, tableName)
      .query(`
        SELECT 
          COLUMN_NAME as name,
          DATA_TYPE as type,
          IS_NULLABLE as nullable
        FROM INFORMATION_SCHEMA.COLUMNS
        WHERE TABLE_NAME = @tableName
        ORDER BY ORDINAL_POSITION
      `);

    return result.recordset.map((row: any) => ({
      name: row.name,
      type: row.type,
      nullable: row.nullable === 'YES',
    }));
  }
}
