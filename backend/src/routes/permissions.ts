/**
 * Permissions routes
 * Requirements: 7.1, 7.3, 7.4, 10.5
 */

import { Router, Request, Response } from 'express';
import { requireRole } from '../auth/middleware';
import { FileSystemReportManager } from '../services/ReportManager';
import { ColumnPermission } from '../models';

const router = Router();
const reportManager = new FileSystemReportManager();

/**
 * GET /api/permissions/:reportId
 * Get column permissions for a report
 * Admin only
 */
router.get('/:reportId', requireRole('admin'), async (req: Request, res: Response) => {
  try {
    const { reportId } = req.params;

    if (!reportId) {
      res.status(400).json({
        error: {
          code: 'MISSING_REPORT_ID',
          message: 'Report ID is required',
        },
      });
      return;
    }

    // Load the report
    const report = await reportManager.loadReport(reportId);

    // Return column permissions
    res.json({
      reportId: report.id,
      reportName: report.name,
      columnPermissions: report.columnPermissions || [],
    });
  } catch (error) {
    console.error('Error fetching permissions:', error);
    
    if (error instanceof Error && error.message.includes('not found')) {
      res.status(404).json({
        error: {
          code: 'REPORT_NOT_FOUND',
          message: error.message,
        },
      });
      return;
    }

    res.status(500).json({
      error: {
        code: 'FETCH_PERMISSIONS_FAILED',
        message: error instanceof Error ? error.message : 'Failed to fetch permissions',
      },
    });
  }
});

/**
 * PUT /api/permissions/:reportId
 * Update column permissions for a report
 * Admin only
 */
router.put('/:reportId', requireRole('admin'), async (req: Request, res: Response) => {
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

    const { reportId } = req.params;
    const { columnPermissions } = req.body;

    if (!reportId) {
      res.status(400).json({
        error: {
          code: 'MISSING_REPORT_ID',
          message: 'Report ID is required',
        },
      });
      return;
    }

    if (!Array.isArray(columnPermissions)) {
      res.status(400).json({
        error: {
          code: 'INVALID_PERMISSIONS',
          message: 'Column permissions must be an array',
        },
      });
      return;
    }

    // Load the existing report
    const report = await reportManager.loadReport(reportId);

    // Update column permissions
    report.columnPermissions = columnPermissions as ColumnPermission[];

    // Save the updated report
    await reportManager.saveReport(report, req.user.id);

    res.json({
      message: 'Permissions updated successfully',
      reportId: report.id,
      columnPermissions: report.columnPermissions,
    });
  } catch (error) {
    console.error('Error updating permissions:', error);
    
    if (error instanceof Error && error.message.includes('not found')) {
      res.status(404).json({
        error: {
          code: 'REPORT_NOT_FOUND',
          message: error.message,
        },
      });
      return;
    }

    res.status(500).json({
      error: {
        code: 'UPDATE_PERMISSIONS_FAILED',
        message: error instanceof Error ? error.message : 'Failed to update permissions',
      },
    });
  }
});

export default router;
