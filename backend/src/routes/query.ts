/**
 * Query execution routes
 * Requirements: 3.4, 7.2, 8.2, 8.3, 10.4
 */

import { Router, Request, Response } from 'express';
import { connectionManager } from '../index';
import { SQLQueryBuilder } from '../services/SQLQueryBuilder';
import { Report } from '../models';

const router = Router();
const queryBuilder = new SQLQueryBuilder();

/**
 * POST /api/query/execute
 * Execute report query with column permissions applied
 * All authenticated users can access
 */
router.post('/execute', async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      res.status(401).json({
        error: {
          code: 'UNAUTHORIZED',
          message: 'User not authenticated',
        },
      });
      return;
    }

    const report: Report = req.body;

    if (!report || !report.tables || report.tables.length === 0) {
      res.status(400).json({
        error: {
          code: 'INVALID_REPORT',
          message: 'Valid report configuration is required',
        },
      });
      return;
    }

    // Get database connection
    const connection = connectionManager.getConnection();

    if (!connection) {
      res.status(503).json({
        error: {
          code: 'DATABASE_UNAVAILABLE',
          message: 'Database connection is not available',
        },
      });
      return;
    }

    // Build SQL query with column permissions applied based on user role
    const startTime = Date.now();
    const { sql, params } = queryBuilder.buildQuery(report, req.user.role);

    // Execute query
    const result = await connection.query(sql, params);

    const executionTime = Date.now() - startTime;

    // Return results with metadata
    res.json({
      columns: result.columns,
      rows: result.rows,
      rowCount: result.rowCount,
      executionTime,
    });
  } catch (error) {
    console.error('Error executing query:', error);
    
    if (error instanceof Error && error.message.includes('Invalid report')) {
      res.status(400).json({
        error: {
          code: 'INVALID_REPORT',
          message: error.message,
        },
      });
      return;
    }

    res.status(500).json({
      error: {
        code: 'QUERY_EXECUTION_FAILED',
        message: error instanceof Error ? error.message : 'Failed to execute query',
      },
    });
  }
});

export default router;
