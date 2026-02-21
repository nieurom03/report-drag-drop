/**
 * User and authentication types
 */

export type UserRole = 'viewer' | 'developer' | 'admin';

export interface User {
  id: string;
  username: string;
  role: UserRole;
}

export interface RolePermissions {
  canCreateReports: boolean;
  canEditReports: boolean;
  canExecuteReports: boolean;
  canViewReports: boolean;
  canManagePermissions?: boolean;
  canManageUsers?: boolean;
}

export interface RolesConfig {
  roles: {
    [key in UserRole]: RolePermissions;
  };
}
