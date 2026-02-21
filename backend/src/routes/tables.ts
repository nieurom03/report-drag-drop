/**
 * Tables routes
 * Requirements: 1.1, 5.7, 10.2
 */

import { Router, Request, Response } from 'express';
import { connectionManager } from '../index';

const router = Router();

/**
 * GET /api/tables
 * Return list of tables from connected database
 * Requires authentication
 */
router.get('/', async (req: Request, res: Response) => {
  try {
    // Get the default database connection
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

    // Get list of tables
    const tables = await connection.getTables();

    res.json({
      tables,
    });
  } catch (error) {
    console.error('Error fetching tables:', error);
    
    res.status(500).json({
      error: {
        code: 'FETCH_TABLES_FAILED',
        message: error instanceof Error ? error.message : 'Failed to fetch tables',
      },
    });
  }
});

export default router;
