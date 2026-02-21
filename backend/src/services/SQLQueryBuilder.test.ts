/**
 * SQL Query Builder Tests
 * Requirements: 2.1, 2.2, 2.4, 3.3, 7.2
 */

import { SQLQueryBuilder } from './SQLQueryBuilder';
import { Report } from '../models';

describe('SQLQueryBuilder', () => {
  let queryBuilder: SQLQueryBuilder;

  beforeEach(() => {
    queryBuilder = new SQLQueryBuilder();
  });

  describe('buildQuery', () => {
    it('should build a simple single-table query', () => {
      const report: Report = {
        id: 'report-1',
        name: 'Test Report',
        tables: [
          {
            id: 'table-1',
            tableName: 'users',
            position: { x: 0, y: 0 },
            selectedColumns: ['id', 'name', 'email']
          }
        ],
        joins: [],
        filters: [],
        rowLimit: 100,
        columnPermissions: []
      };

      const result = queryBuilder.buildQuery(report, 'developer');

      expect(result.sql).toBe('SELECT users.id, users.name, users.email FROM users LIMIT 100');
      expect(result.params).toEqual([]);
    });

    it('should build a query with joins', () => {
      const report: Report = {
        id: 'report-2',
        name: 'Join Report',
        tables: [
          {
            id: 'table-1',
            tableName: 'orders',
            position: { x: 0, y: 0 },
            selectedColumns: ['id', 'customer_id', 'total']
          },
          {
            id: 'table-2',
            tableName: 'customers',
            position: { x: 200, y: 0 },
            selectedColumns: ['id', 'name']
          }
        ],
        joins: [
          {
            id: 'join-1',
            leftTableId: 'table-1',
            leftColumn: 'customer_id',
            rightTableId: 'table-2',
            rightColumn: 'id',
            joinType: 'INNER'
          }
        ],
        filters: [],
        rowLimit: 50,
        columnPermissions: []
      };

      const result = queryBuilder.buildQuery(report, 'developer');

      expect(result.sql).toBe(
        'SELECT orders.id, orders.customer_id, orders.total, customers.id, customers.name FROM orders INNER JOIN customers ON orders.customer_id = customers.id LIMIT 50'
      );
      expect(result.params).toEqual([]);
    });

    it('should build a query with filters', () => {
      const report: Report = {
        id: 'report-3',
        name: 'Filter Report',
        tables: [
          {
            id: 'table-1',
            tableName: 'products',
            position: { x: 0, y: 0 },
            selectedColumns: ['id', 'name', 'price']
          }
        ],
        joins: [],
        filters: [
          {
            id: 'filter-1',
            tableId: 'table-1',
            column: 'price',
            operator: 'gt',
            value: 100
          },
          {
            id: 'filter-2',
            tableId: 'table-1',
            column: 'name',
            operator: 'like',
            value: '%laptop%'
          }
        ],
        rowLimit: 20,
        columnPermissions: []
      };

      const result = queryBuilder.buildQuery(report, 'developer');

      expect(result.sql).toBe(
        'SELECT products.id, products.name, products.price FROM products WHERE products.price > $1 AND products.name LIKE $2 LIMIT 20'
      );
      expect(result.params).toEqual([100, '%laptop%']);
    });

    it('should apply column permissions for viewer role', () => {
      const report: Report = {
        id: 'report-4',
        name: 'Permission Report',
        tables: [
          {
            id: 'table-1',
            tableName: 'employees',
            position: { x: 0, y: 0 },
            selectedColumns: ['id', 'name', 'salary', 'email']
          }
        ],
        joins: [],
        filters: [],
        rowLimit: 100,
        columnPermissions: [
          {
            tableId: 'table-1',
            column: 'salary',
            allowedRoles: ['admin', 'developer']
          },
          {
            tableId: 'table-1',
            column: 'email',
            allowedRoles: ['admin', 'developer']
          }
        ]
      };

      const result = queryBuilder.buildQuery(report, 'viewer');

      expect(result.sql).toBe('SELECT employees.id, employees.name FROM employees LIMIT 100');
      expect(result.params).toEqual([]);
    });
  });

  describe('validateReport', () => {
    it('should validate a report with at least one table', () => {
      const report: Report = {
        id: 'report-1',
        name: 'Valid Report',
        tables: [
          {
            id: 'table-1',
            tableName: 'users',
            position: { x: 0, y: 0 },
            selectedColumns: ['id']
          }
        ],
        joins: [],
        filters: [],
        rowLimit: 100,
        columnPermissions: []
      };

      const result = queryBuilder.validateReport(report);

      expect(result.valid).toBe(true);
      expect(result.errors).toEqual([]);
    });

    it('should reject a report with no tables', () => {
      const report: Report = {
        id: 'report-2',
        name: 'Invalid Report',
        tables: [],
        joins: [],
        filters: [],
        rowLimit: 100,
        columnPermissions: []
      };

      const result = queryBuilder.validateReport(report);

      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Report must have at least one table');
    });

    it('should reject joins with invalid table references', () => {
      const report: Report = {
        id: 'report-3',
        name: 'Invalid Join Report',
        tables: [
          {
            id: 'table-1',
            tableName: 'users',
            position: { x: 0, y: 0 },
            selectedColumns: ['id']
          }
        ],
        joins: [
          {
            id: 'join-1',
            leftTableId: 'table-1',
            leftColumn: 'id',
            rightTableId: 'table-999',
            rightColumn: 'user_id',
            joinType: 'INNER'
          }
        ],
        filters: [],
        rowLimit: 100,
        columnPermissions: []
      };

      const result = queryBuilder.validateReport(report);

      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });

    it('should reject filters with invalid table references', () => {
      const report: Report = {
        id: 'report-4',
        name: 'Invalid Filter Report',
        tables: [
          {
            id: 'table-1',
            tableName: 'users',
            position: { x: 0, y: 0 },
            selectedColumns: ['id']
          }
        ],
        joins: [],
        filters: [
          {
            id: 'filter-1',
            tableId: 'table-999',
            column: 'name',
            operator: 'eq',
            value: 'test'
          }
        ],
        rowLimit: 100,
        columnPermissions: []
      };

      const result = queryBuilder.validateReport(report);

      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });
  });

  describe('applyColumnPermissions', () => {
    it('should filter out restricted columns for viewer role', () => {
      const report: Report = {
        id: 'report-1',
        name: 'Permission Test',
        tables: [
          {
            id: 'table-1',
            tableName: 'users',
            position: { x: 0, y: 0 },
            selectedColumns: ['id', 'name', 'salary', 'ssn']
          }
        ],
        joins: [],
        filters: [],
        rowLimit: 100,
        columnPermissions: [
          {
            tableId: 'table-1',
            column: 'salary',
            allowedRoles: ['admin', 'developer']
          },
          {
            tableId: 'table-1',
            column: 'ssn',
            allowedRoles: ['admin']
          }
        ]
      };

      const filtered = queryBuilder.applyColumnPermissions(report, 'viewer');

      expect(filtered.tables[0].selectedColumns).toEqual(['id', 'name']);
    });

    it('should not filter columns for admin role', () => {
      const report: Report = {
        id: 'report-2',
        name: 'Admin Test',
        tables: [
          {
            id: 'table-1',
            tableName: 'users',
            position: { x: 0, y: 0 },
            selectedColumns: ['id', 'name', 'salary', 'ssn']
          }
        ],
        joins: [],
        filters: [],
        rowLimit: 100,
        columnPermissions: [
          {
            tableId: 'table-1',
            column: 'salary',
            allowedRoles: ['admin', 'developer']
          },
          {
            tableId: 'table-1',
            column: 'ssn',
            allowedRoles: ['admin']
          }
        ]
      };

      const filtered = queryBuilder.applyColumnPermissions(report, 'admin');

      expect(filtered.tables[0].selectedColumns).toEqual(['id', 'name', 'salary', 'ssn']);
    });
  });
});
