/**
 * Report Manager - Handles report persistence and retrieval
 * Requirements: 4.1, 4.2, 4.3
 */

import * as fs from 'fs/promises';
import * as path from 'path';
import { Report } from '../models';

export interface ReportSummary {
  id: string;
  name: string;
  createdBy: string;
  createdAt: string;
  lastModified: string;
}

export interface ReportManager {
  saveReport(report: Report, userId: string): Promise<string>;
  loadReport(reportId: string): Promise<Report>;
  listReports(userId: string, role: string): Promise<ReportSummary[]>;
  deleteReport(reportId: string, userId: string): Promise<void>;
  reportExists(reportName: string): Promise<boolean>;
}

export class FileSystemReportManager implements ReportManager {
  private reportsDir: string;

  constructor(reportsDir: string = './reports') {
    this.reportsDir = reportsDir;
  }

  /**
   * Save a report to the file system
   * Requirements: 4.1, 4.2
   */
  async saveReport(report: Report, userId: string): Promise<string> {
    // Ensure reports directory exists
    await this.ensureReportsDirectory();

    // Generate unique ID if new report (no ID or empty ID)
    if (!report.id || report.id.trim() === '') {
      report.id = this.generateReportId();
    }

    // Add metadata
    const now = new Date().toISOString();
    const reportWithMetadata: Report = {
      ...report,
      createdBy: report.createdBy || userId,
      createdAt: report.createdAt || now,
      lastModified: now,
    };

    // Serialize to JSON
    const jsonContent = JSON.stringify(reportWithMetadata, null, 2);

    // Write to file system
    const filePath = this.getReportFilePath(report.id);
    await fs.writeFile(filePath, jsonContent, 'utf-8');

    return report.id;
  }

  /**
   * Load a report from the file system
   * Requirements: 4.3
   */
  async loadReport(reportId: string): Promise<Report> {
    const filePath = this.getReportFilePath(reportId);

    try {
      // Read JSON file
      const jsonContent = await fs.readFile(filePath, 'utf-8');

      // Parse and validate structure
      const report = JSON.parse(jsonContent) as Report;

      // Basic validation
      if (!report.id || !report.name) {
        throw new Error('Invalid report structure: missing required fields');
      }

      return report;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        throw new Error(`Report not found: ${reportId}`);
      }
      throw error;
    }
  }

  /**
   * List all reports in the reports directory
   * Requirements: 4.3
   */
  async listReports(userId: string, role: string): Promise<ReportSummary[]> {
    await this.ensureReportsDirectory();

    try {
      // Read all files in reports directory
      const files = await fs.readdir(this.reportsDir);

      // Filter JSON files
      const jsonFiles = files.filter(file => file.endsWith('.json'));

      // Read and parse each report file
      const summaries: ReportSummary[] = [];

      for (const file of jsonFiles) {
        try {
          const filePath = path.join(this.reportsDir, file);
          const jsonContent = await fs.readFile(filePath, 'utf-8');
          const report = JSON.parse(jsonContent) as Report;

          // Create summary
          summaries.push({
            id: report.id,
            name: report.name,
            createdBy: report.createdBy || 'unknown',
            createdAt: report.createdAt || '',
            lastModified: report.lastModified || '',
          });
        } catch (error) {
          // Skip invalid files
          console.error(`Error reading report file ${file}:`, error);
        }
      }

      return summaries;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        return [];
      }
      throw error;
    }
  }

  /**
   * Delete a report from the file system
   * Requirements: 4.3
   */
  async deleteReport(reportId: string, userId: string): Promise<void> {
    const filePath = this.getReportFilePath(reportId);

    try {
      await fs.unlink(filePath);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        throw new Error(`Report not found: ${reportId}`);
      }
      throw error;
    }
  }

  /**
   * Check if a report with the given name already exists
   * Requirements: 4.2
   */
  async reportExists(reportName: string): Promise<boolean> {
    const summaries = await this.listReports('', '');

    return summaries.some(summary => summary.name === reportName);
  }

  /**
   * Ensure the reports directory exists
   */
  private async ensureReportsDirectory(): Promise<void> {
    try {
      await fs.access(this.reportsDir);
    } catch {
      await fs.mkdir(this.reportsDir, { recursive: true });
    }
  }

  /**
   * Generate a unique report ID
   */
  private generateReportId(): string {
    return `report-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
  }

  /**
   * Get the file path for a report
   */
  private getReportFilePath(reportId: string): string {
    return path.join(this.reportsDir, `${reportId}.json`);
  }
}
