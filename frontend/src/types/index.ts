// User and Authentication Types
export interface User {
  id: string;
  username: string;
  role: 'viewer' | 'developer' | 'admin';
}

// Database Types
export interface DatabaseTable {
  name: string;
  schema: string;
  columns: ColumnInfo[];
}

export interface ColumnInfo {
  name: string;
  type: string;
  nullable: boolean;
}

// Report Types
export interface Report {
  id: string;
  name: string;
  tables: CanvasTable[];
  joins: Join[];
  filters: Filter[];
  rowLimit: number;
  columnPermissions: ColumnPermission[];
}

export interface CanvasTable {
  id: string;
  tableName: string;
  position: { x: number; y: number };
  selectedColumns: string[];
}

export interface Join {
  id: string;
  leftTableId: string;
  leftColumn: string;
  rightTableId: string;
  rightColumn: string;
  joinType: 'INNER' | 'LEFT' | 'RIGHT' | 'FULL';
}

export interface Filter {
  id: string;
  tableId: string;
  column: string;
  operator: 'eq' | 'ne' | 'gt' | 'lt' | 'gte' | 'lte' | 'like' | 'in';
  value: string | number | string[];
}

export interface ColumnPermission {
  tableId: string;
  column: string;
  allowedRoles: string[];
}

// Query Result Types
export interface QueryResult {
  columns: string[];
  rows: Record<string, any>[];
  rowCount: number;
  executionTime: number;
}

// Report Summary Types
export interface ReportSummary {
  id: string;
  name: string;
  createdBy: string;
  createdAt: string;
  lastModified: string;
}
