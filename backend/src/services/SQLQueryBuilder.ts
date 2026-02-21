/**
 * SQL Query Builder Service
 * Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 3.2, 3.3, 7.1, 7.2, 7.4
 */

import { Report, CanvasTable, Join, Filter, ValidationResult } from '../models';

export interface QueryBuilderService {
  buildQuery(report: Report, userRole: string): { sql: string; params: any[] };
  validateReport(report: Report): ValidationResult;
  applyColumnPermissions(report: Report, role: string): Report;
}

export class SQLQueryBuilder implements QueryBuilderService {
  /**
   * Build SQL query from report configuration
   * Requirements: 2.1, 3.3
   */
  buildQuery(report: Report, userRole: string): { sql: string; params: any[] } {
    // Apply column permissions based on role
    const filteredReport = this.applyColumnPermissions(report, userRole);

    // Validate the report
    const validation = this.validateReport(filteredReport);
    if (!validation.valid) {
      throw new Error(`Invalid report: ${validation.errors.join(', ')}`);
    }

    const params: any[] = [];
    let sql = '';

    // Build SELECT clause
    sql += this.buildSelectClause(filteredReport);

    // Build FROM clause
    sql += this.buildFromClause(filteredReport);

    // Build JOIN clauses
    sql += this.buildJoinClauses(filteredReport);

    // Build WHERE clause
    const whereClause = this.buildWhereClause(filteredReport, params);
    if (whereClause) {
      sql += whereClause;
    }

    // Build LIMIT clause
    sql += this.buildLimitClause(filteredReport);

    return { sql, params };
  }

  /**
   * Build SELECT clause with selected columns
   * Requirements: 2.1
   */
  private buildSelectClause(report: Report): string {
    const columns: string[] = [];

    for (const table of report.tables) {
      if (table.selectedColumns.length === 0) {
        // If no columns selected, select all (*)
        columns.push(`${table.tableName}.*`);
      } else {
        // Add each selected column with table prefix
        for (const column of table.selectedColumns) {
          columns.push(`${table.tableName}.${column}`);
        }
      }
    }

    if (columns.length === 0) {
      throw new Error('No columns selected in report');
    }

    return `SELECT ${columns.join(', ')}`;
  }

  /**
   * Build FROM clause with first table
   * Requirements: 2.1
   */
  private buildFromClause(report: Report): string {
    if (report.tables.length === 0) {
      throw new Error('No tables in report');
    }

    const firstTable = report.tables[0];
    return ` FROM ${firstTable.tableName}`;
  }

  /**
   * Build JOIN clauses for all joins in the report
   * Requirements: 2.2, 2.3
   */
  private buildJoinClauses(report: Report): string {
    if (report.joins.length === 0) {
      return '';
    }

    // Create a map of table IDs to table names
    const tableMap = new Map<string, string>();
    for (const table of report.tables) {
      tableMap.set(table.id, table.tableName);
    }

    let joinClauses = '';

    // Process joins in order
    for (const join of report.joins) {
      const leftTableName = tableMap.get(join.leftTableId);
      const rightTableName = tableMap.get(join.rightTableId);

      if (!leftTableName || !rightTableName) {
        throw new Error(`Invalid table reference in join ${join.id}`);
      }

      // Build the JOIN clause
      joinClauses += ` ${join.joinType} JOIN ${rightTableName} ON ${leftTableName}.${join.leftColumn} = ${rightTableName}.${join.rightColumn}`;
    }

    return joinClauses;
  }

  /**
   * Build WHERE clause from filters with parameterized queries
   * Requirements: 2.4, 2.5
   */
  /**
     * Build WHERE clause from filters with parameterized queries
     * Requirements: 2.4, 2.5
     */
    private buildWhereClause(report: Report, params: any[]): string {
      if (report.filters.length === 0) {
        return '';
      }

      // Create a map of table IDs to table names
      const tableMap = new Map<string, string>();
      for (const table of report.tables) {
        tableMap.set(table.id, table.tableName);
      }

      const conditions: string[] = [];

      for (const filter of report.filters) {
        const tableName = tableMap.get(filter.tableId);
        if (!tableName) {
          throw new Error(`Invalid table reference in filter ${filter.id}`);
        }

        const columnRef = `${tableName}.${filter.column}`;
        let condition = '';

        switch (filter.operator) {
          case 'eq':
            params.push(filter.value);
            condition = `${columnRef} = $${params.length}`;
            break;
          case 'ne':
            params.push(filter.value);
            condition = `${columnRef} != $${params.length}`;
            break;
          case 'gt':
            params.push(filter.value);
            condition = `${columnRef} > $${params.length}`;
            break;
          case 'lt':
            params.push(filter.value);
            condition = `${columnRef} < $${params.length}`;
            break;
          case 'gte':
            params.push(filter.value);
            condition = `${columnRef} >= $${params.length}`;
            break;
          case 'lte':
            params.push(filter.value);
            condition = `${columnRef} <= $${params.length}`;
            break;
          case 'like':
            params.push(filter.value);
            condition = `${columnRef} LIKE $${params.length}`;
            break;
          case 'in':
            if (!Array.isArray(filter.value)) {
              throw new Error(`Filter ${filter.id} with "in" operator must have an array value`);
            }
            // For IN operator, we need to add each value as a parameter
            const placeholders: string[] = [];
            for (const val of filter.value) {
              params.push(val);
              placeholders.push(`$${params.length}`);
            }
            condition = `${columnRef} IN (${placeholders.join(', ')})`;
            break;
          default:
            throw new Error(`Unsupported filter operator: ${filter.operator}`);
        }

        conditions.push(condition);
      }

      return ` WHERE ${conditions.join(' AND ')}`;
    }


  /**
   * Build LIMIT clause for row limit enforcement
   * Requirements: 3.2, 3.3
   */
  private buildLimitClause(report: Report): string {
    if (report.rowLimit && report.rowLimit > 0) {
      return ` LIMIT ${report.rowLimit}`;
    }
    return '';
  }

  /**
   * Validate report configuration
   * Requirements: 2.3, 2.5
   */
  validateReport(report: Report): ValidationResult {
    const errors: string[] = [];

    // Validate at least one table is selected
    if (!report.tables || report.tables.length === 0) {
      errors.push('Report must have at least one table');
    }

    // Create a map of table IDs for validation
    const tableIds = new Set(report.tables.map(t => t.id));

    // Validate all joins reference valid tables
    for (const join of report.joins) {
      if (!tableIds.has(join.leftTableId)) {
        errors.push(`Join ${join.id} references invalid left table: ${join.leftTableId}`);
      }
      if (!tableIds.has(join.rightTableId)) {
        errors.push(`Join ${join.id} references invalid right table: ${join.rightTableId}`);
      }
    }

    // Validate all filters reference valid tables
    for (const filter of report.filters) {
      if (!tableIds.has(filter.tableId)) {
        errors.push(`Filter ${filter.id} references invalid table: ${filter.tableId}`);
      }
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  /**
   * Apply column permissions based on user role
   * Requirements: 7.1, 7.2, 7.4
   */
  applyColumnPermissions(report: Report, role: string): Report {
    // Create a deep copy of the report
    const filteredReport: Report = JSON.parse(JSON.stringify(report));

    // Build a map of restricted columns for this role
    const restrictedColumns = new Map<string, Set<string>>();

    for (const permission of report.columnPermissions) {
      if (!permission.allowedRoles.includes(role)) {
        // This column is restricted for this role
        if (!restrictedColumns.has(permission.tableId)) {
          restrictedColumns.set(permission.tableId, new Set());
        }
        restrictedColumns.get(permission.tableId)!.add(permission.column);
      }
    }

    // Filter out restricted columns from each table
    for (const table of filteredReport.tables) {
      const restricted = restrictedColumns.get(table.id);
      if (restricted) {
        table.selectedColumns = table.selectedColumns.filter(
          column => !restricted.has(column)
        );
      }
    }

    return filteredReport;
  }
}
