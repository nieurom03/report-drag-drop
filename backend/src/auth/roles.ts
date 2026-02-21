/**
 * Role permissions configuration and management
 */

import { readFileSync } from 'fs';
import { join } from 'path';
import { RolesConfig, UserRole, RolePermissions } from './types';

export class RoleManager {
  private config: RolesConfig;

  constructor(configPath?: string) {
    const path = configPath || join(process.cwd(), 'config', 'roles.json');
    this.config = this.loadConfig(path);
  }

  private loadConfig(path: string): RolesConfig {
    try {
      const fileContent = readFileSync(path, 'utf-8');
      return JSON.parse(fileContent) as RolesConfig;
    } catch (error) {
      // Return default configuration if file doesn't exist
      return this.getDefaultConfig();
    }
  }

  private getDefaultConfig(): RolesConfig {
    return {
      roles: {
        viewer: {
          canCreateReports: false,
          canEditReports: false,
          canExecuteReports: true,
          canViewReports: true,
        },
        developer: {
          canCreateReports: true,
          canEditReports: true,
          canExecuteReports: true,
          canViewReports: true,
        },
        admin: {
          canCreateReports: true,
          canEditReports: true,
          canExecuteReports: true,
          canViewReports: true,
          canManagePermissions: true,
          canManageUsers: true,
        },
      },
    };
  }

  getPermissions(role: UserRole): RolePermissions {
    return this.config.roles[role];
  }

  hasPermission(role: UserRole, permission: keyof RolePermissions): boolean {
    const permissions = this.getPermissions(role);
    return permissions[permission] === true;
  }

  getAllRoles(): RolesConfig {
    return this.config;
  }
}
