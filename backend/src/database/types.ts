/**
 * Database configuration and connection interfaces
 * Requirements: 5.1, 5.2, 5.3, 5.4
 */

export interface DatabaseConfig {
  type: 'postgres' | 'mysql' | 'oracle' | 'mssql';
  host: string;
  port: number;
  database: string;
  username: string;
  password: string;
  poolSize: number;
}

export interface ColumnInfo {
  name: string;
  type: string;
  nullable: boolean;
}

export interface DatabaseTable {
  name: string;
  schema: string;
  columns: ColumnInfo[];
}

export interface QueryResult {
  columns: string[];
  rows: Record<string, any>[];
  rowCount: number;
  executionTime: number;
}

export interface DatabaseConnection {
  connect(): Promise<void>;
  disconnect(): Promise<void>;
  query(sql: string, params: any[]): Promise<QueryResult>;
  getTables(): Promise<DatabaseTable[]>;
  getTableSchema(tableName: string): Promise<ColumnInfo[]>;
}

export interface ConnectionManager {
  getConnection(type: string): DatabaseConnection;
  createConnection(config: DatabaseConfig): Promise<DatabaseConnection>;
  closeAll(): Promise<void>;
}
