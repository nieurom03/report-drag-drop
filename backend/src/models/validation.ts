/**
 * Validation schemas for report models
 * Requirements: 2.1, 2.2, 2.4, 4.1
 */

import { CanvasTable, Join, Filter, ColumnPermission, Report, ValidationResult } from './Report';

export function validateCanvasTable(table: any): ValidationResult {
  const errors: string[] = [];

  if (!table.id || typeof table.id !== 'string') {
    errors.push('CanvasTable must have a valid id');
  }

  if (!table.tableName || typeof table.tableName !== 'string') {
    errors.push('CanvasTable must have a valid tableName');
  }

  if (!table.position || typeof table.position.x !== 'number' || typeof table.position.y !== 'number') {
    errors.push('CanvasTable must have a valid position with x and y coordinates');
  }

  if (!Array.isArray(table.selectedColumns)) {
    errors.push('CanvasTable must have a selectedColumns array');
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

export function validateJoin(join: any): ValidationResult {
  const errors: string[] = [];

  if (!join.id || typeof join.id !== 'string') {
    errors.push('Join must have a valid id');
  }

  if (!join.leftTableId || typeof join.leftTableId !== 'string') {
    errors.push('Join must have a valid leftTableId');
  }

  if (!join.leftColumn || typeof join.leftColumn !== 'string') {
    errors.push('Join must have a valid leftColumn');
  }

  if (!join.rightTableId || typeof join.rightTableId !== 'string') {
    errors.push('Join must have a valid rightTableId');
  }

  if (!join.rightColumn || typeof join.rightColumn !== 'string') {
    errors.push('Join must have a valid rightColumn');
  }

  const validJoinTypes = ['INNER', 'LEFT', 'RIGHT', 'FULL'];
  if (!join.joinType || !validJoinTypes.includes(join.joinType)) {
    errors.push('Join must have a valid joinType (INNER, LEFT, RIGHT, or FULL)');
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

export function validateFilter(filter: any): ValidationResult {
  const errors: string[] = [];

  if (!filter.id || typeof filter.id !== 'string') {
    errors.push('Filter must have a valid id');
  }

  if (!filter.tableId || typeof filter.tableId !== 'string') {
    errors.push('Filter must have a valid tableId');
  }

  if (!filter.column || typeof filter.column !== 'string') {
    errors.push('Filter must have a valid column');
  }

  const validOperators = ['eq', 'ne', 'gt', 'lt', 'gte', 'lte', 'like', 'in'];
  if (!filter.operator || !validOperators.includes(filter.operator)) {
    errors.push('Filter must have a valid operator (eq, ne, gt, lt, gte, lte, like, in)');
  }

  if (filter.value === undefined || filter.value === null) {
    errors.push('Filter must have a value');
  }

  if (filter.operator === 'in' && !Array.isArray(filter.value)) {
    errors.push('Filter with "in" operator must have an array value');
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

export function validateColumnPermission(permission: any): ValidationResult {
  const errors: string[] = [];

  if (!permission.tableId || typeof permission.tableId !== 'string') {
    errors.push('ColumnPermission must have a valid tableId');
  }

  if (!permission.column || typeof permission.column !== 'string') {
    errors.push('ColumnPermission must have a valid column');
  }

  if (!Array.isArray(permission.allowedRoles)) {
    errors.push('ColumnPermission must have an allowedRoles array');
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

export function validateReport(report: any): ValidationResult {
  const errors: string[] = [];

  if (!report.id || typeof report.id !== 'string') {
    errors.push('Report must have a valid id');
  }

  if (!report.name || typeof report.name !== 'string') {
    errors.push('Report must have a valid name');
  }

  if (!Array.isArray(report.tables)) {
    errors.push('Report must have a tables array');
  } else {
    report.tables.forEach((table: any, index: number) => {
      const result = validateCanvasTable(table);
      if (!result.valid) {
        errors.push(`Table at index ${index}: ${result.errors.join(', ')}`);
      }
    });
  }

  if (!Array.isArray(report.joins)) {
    errors.push('Report must have a joins array');
  } else {
    report.joins.forEach((join: any, index: number) => {
      const result = validateJoin(join);
      if (!result.valid) {
        errors.push(`Join at index ${index}: ${result.errors.join(', ')}`);
      }
    });
  }

  if (!Array.isArray(report.filters)) {
    errors.push('Report must have a filters array');
  } else {
    report.filters.forEach((filter: any, index: number) => {
      const result = validateFilter(filter);
      if (!result.valid) {
        errors.push(`Filter at index ${index}: ${result.errors.join(', ')}`);
      }
    });
  }

  if (typeof report.rowLimit !== 'number' || report.rowLimit < 0) {
    errors.push('Report must have a valid rowLimit (non-negative number)');
  }

  if (!Array.isArray(report.columnPermissions)) {
    errors.push('Report must have a columnPermissions array');
  } else {
    report.columnPermissions.forEach((permission: any, index: number) => {
      const result = validateColumnPermission(permission);
      if (!result.valid) {
        errors.push(`ColumnPermission at index ${index}: ${result.errors.join(', ')}`);
      }
    });
  }

  return {
    valid: errors.length === 0,
    errors
  };
}
