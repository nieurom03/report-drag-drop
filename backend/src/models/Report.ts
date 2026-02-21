/**
 * Report data models and interfaces
 * Requirements: 2.1, 2.2, 2.4, 4.1
 */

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

export interface Report {
  id: string;
  name: string;
  tables: CanvasTable[];
  joins: Join[];
  filters: Filter[];
  rowLimit: number;
  columnPermissions: ColumnPermission[];
  createdBy?: string;
  createdAt?: string;
  lastModified?: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}
