/**
 * Reports routes
 * Requirements: 4.2, 4.3, 6.2, 6.3, 6.4, 6.5, 8.1, 10.3
 */

import { Router, Request, Response } from 'express';
import { requireRole } from '../auth/middleware';
import { FileSystemReportManager } from '../services/ReportManager';
import { Report } from '../models';

const router = Router();
const reportManager = new FileSystemReportManager();

/**
 * GET /api/reports
 * List all reports (filtered by role)
 * All authenticated users can access
 */
router.get('/', async (req: Request, res: Response) => {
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

    const reports = await reportManager.listReports(req.user.id, req.user.role);

    res.json({
      reports,
    });
  } catch (error) {
    console.error('Error listing reports:', error);
    
    res.status(500).json({
      error: {
        code: 'LIST_REPORTS_FAILED',
        message: error instanceof Error ? error.message : 'Failed to list reports',
      },
    });
  }
});

/**
 * GET /api/reports/:id
 * Load specific report
 * All authenticated users can access
 */
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (!id) {
      res.status(400).json({
        error: {
          code: 'MISSING_REPORT_ID',
          message: 'Report ID is required',
        },
      });
      return;
    }

    const report = await reportManager.loadReport(id);

    res.json({
      report,
    });
  } catch (error) {
    console.error('Error loading report:', error);
    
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
        code: 'LOAD_REPORT_FAILED',
        message: error instanceof Error ? error.message : 'Failed to load report',
      },
    });
  }
});

/**
 * POST /api/reports
 * Save new report
 * Developer and admin only
 */
router.post('/', requireRole('developer', 'admin'), async (req: Request, res: Response) => {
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

    if (!report.name) {
      res.status(400).json({
        error: {
          code: 'MISSING_REPORT_NAME',
          message: 'Report name is required',
        },
      });
      return;
    }

    // Check if report with same name already exists
    const exists = await reportManager.reportExists(report.name);
    if (exists && !report.id) {
      res.status(409).json({
        error: {
          code: 'REPORT_NAME_EXISTS',
          message: `A report with the name "${report.name}" already exists`,
        },
      });
      return;
    }

    const reportId = await reportManager.saveReport(report, req.user.id);

    res.status(201).json({
      reportId,
      message: 'Report saved successfully',
    });
  } catch (error) {
    console.error('Error saving report:', error);
    
    res.status(500).json({
      error: {
        code: 'SAVE_REPORT_FAILED',
        message: error instanceof Error ? error.message : 'Failed to save report',
      },
    });
  }
});

/**
 * PUT /api/reports/:id
 * Update existing report
 * Developer and admin only
 */
router.put('/:id', requireRole('developer', 'admin'), async (req: Request, res: Response) => {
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

    const { id } = req.params;
    const report: Report = req.body;

    if (!id) {
      res.status(400).json({
        error: {
          code: 'MISSING_REPORT_ID',
          message: 'Report ID is required',
        },
      });
      return;
    }

    // Ensure the report ID matches the URL parameter
    report.id = id;

    const reportId = await reportManager.saveReport(report, req.user.id);

    res.json({
      reportId,
      message: 'Report updated successfully',
    });
  } catch (error) {
    console.error('Error updating report:', error);
    
    res.status(500).json({
      error: {
        code: 'UPDATE_REPORT_FAILED',
        message: error instanceof Error ? error.message : 'Failed to update report',
      },
    });
  }
});

/**
 * DELETE /api/reports/:id
 * Delete report
 * Developer and admin only
 */
router.delete('/:id', requireRole('developer', 'admin'), async (req: Request, res: Response) => {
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

    const { id } = req.params;

    if (!id) {
      res.status(400).json({
        error: {
          code: 'MISSING_REPORT_ID',
          message: 'Report ID is required',
        },
      });
      return;
    }

    await reportManager.deleteReport(id, req.user.id);

    res.json({
      message: 'Report deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting report:', error);
    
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
        code: 'DELETE_REPORT_FAILED',
        message: error instanceof Error ? error.message : 'Failed to delete report',
      },
    });
  }
});

export default router;
