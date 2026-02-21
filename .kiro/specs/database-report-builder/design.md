# Design Document: Database Report Builder

## Overview

The Database Report Builder is a full-stack web application that provides a visual interface for creating and executing database queries across multiple database systems. The architecture follows a client-server model with a React-based frontend for the visual query builder and a Node.js/Express backend that handles database connections, query execution, and report management.

The system uses a drag-and-drop interface where users can visually construct SQL queries by placing tables on a canvas, drawing connections to represent joins, and adding filter conditions. Reports are persisted as JSON files that capture the complete query configuration, enabling reuse and sharing across users with appropriate permissions.

## Architecture

### High-Level Architecture

```mermaid
graph TB
    subgraph Frontend
        UI[React UI Components]
        Canvas[Canvas Component]
        Sidebar[Table Sidebar]
        Store[State Management]
    end
    
    subgraph Backend
        API[Express API Server]
        Auth[Authentication Middleware]
        DBConn[Database Connection Pool]
        QueryBuilder[Query Builder Service]
        ReportMgr[Report Manager]
    end
    
    subgraph Storage
        Reports[JSON Report Files]
        Config[Configuration Files]
    end
    
    subgraph Databases
        PG[(PostgreSQL)]
        MY[(MySQL)]
        OR[(Oracle)]
        MS[(MSSQL)]
    end
    
    UI --> Canvas
    UI --> Sidebar
    UI --> Store
    Store --> API
    API --> Auth
    Auth --> QueryBuilder
    Auth --> ReportMgr
    QueryBuilder --> DBConn
    ReportMgr --> Reports
    DBConn --> PG
    DBConn --> MY
    DBConn --> OR
    DBConn --> MS
    API --> Config
```

### Technology Stack

**Frontend:**
- React 18+ for UI components
- React DnD or React Flow for drag-and-drop canvas
- Axios for API communication
- Context API or Redux for state management
- CSS Modules or Styled Components for theming

**Backend:**
- Node.js with Express for REST API
- node-postgres (pg) for PostgreSQL
- mysql2 for MySQL
- oracledb for Oracle
- mssql for MSSQL
- JWT for authentication
- File system for report storage

### Design Principles

1. **Separation of Concerns**: Frontend handles presentation and user interaction; backend handles business logic and data access
2. **Database Abstraction**: Use a unified interface for all database operations to support multiple database types
3. **Role-Based Security**: Enforce permissions at both API and query execution levels
4. **Stateless API**: Backend API is stateless; authentication via JWT tokens
5. **Declarative Query Building**: Reports are declarative JSON structures that are translated to SQL

## Components and Interfaces

### Frontend Components

#### 1. App Container
Main application component that handles routing and authentication state.

```typescript
interface User {
  id: string;
  username: string;
  role: 'viewer' | 'developer' | 'admin';
}

interface AppState {
  user: User | null;
  isAuthenticated: boolean;
}
```

#### 2. Table Sidebar Component
Displays the list of available tables from the connected database.

```typescript
interface TableSidebarProps {
  tables: DatabaseTable[];
  onTableDragStart: (table: DatabaseTable) => void;
}

interface DatabaseTable {
  name: string;
  schema: string;
  columns: ColumnInfo[];
}

interface ColumnInfo {
  name: string;
  type: string;
  nullable: boolean;
}
```

#### 3. Canvas Component
The main visual workspace for building queries.

```typescript
interface CanvasProps {
  report: Report;
  onReportChange: (report: Report) => void;
  readonly: boolean;
}

interface Report {
  id: string;
  name: string;
  tables: CanvasTable[];
  joins: Join[];
  filters: Filter[];
  rowLimit: number;
  columnPermissions: ColumnPermission[];
}

interface CanvasTable {
  id: string;
  tableName: string;
  position: { x: number; y: number };
  selectedColumns: string[];
}

interface Join {
  id: string;
  leftTableId: string;
  leftColumn: string;
  rightTableId: string;
  rightColumn: string;
  joinType: 'INNER' | 'LEFT' | 'RIGHT' | 'FULL';
}

interface Filter {
  id: string;
  tableId: string;
  column: string;
  operator: 'eq' | 'ne' | 'gt' | 'lt' | 'gte' | 'lte' | 'like' | 'in';
  value: string | number | string[];
}

interface ColumnPermission {
  tableId: string;
  column: string;
  allowedRoles: string[];
}
```

#### 4. Query Controls Component
Controls above the canvas for configuring and executing queries.

```typescript
interface QueryControlsProps {
  rowLimit: number;
  onRowLimitChange: (limit: number) => void;
  onExecute: () => void;
  onSave: () => void;
  canSave: boolean;
}
```

#### 5. Results Display Component
Displays query results in a table format.

```typescript
interface ResultsDisplayProps {
  results: QueryResult;
  loading: boolean;
  error: string | null;
}

interface QueryResult {
  columns: string[];
  rows: Record<string, any>[];
  rowCount: number;
  executionTime: number;
}
```

#### 6. Report List Component
Displays saved reports for viewer role.

```typescript
interface ReportListProps {
  reports: ReportSummary[];
  onReportSelect: (reportId: string) => void;
}

interface ReportSummary {
  id: string;
  name: string;
  createdBy: string;
  createdAt: string;
  lastModified: string;
}
```

### Backend Components

#### 1. API Routes

```typescript
// Authentication
POST   /api/auth/login
POST   /api/auth/logout
GET    /api/auth/me

// Tables
GET    /api/tables

// Reports
GET    /api/reports
GET    /api/reports/:id
POST   /api/reports
PUT    /api/reports/:id
DELETE /api/reports/:id

// Query Execution
POST   /api/query/execute

// Permissions (admin only)
GET    /api/permissions/:reportId
PUT    /api/permissions/:reportId
```

#### 2. Database Connection Manager

Manages connection pools for multiple database types.

```typescript
interface DatabaseConfig {
  type: 'postgres' | 'mysql' | 'oracle' | 'mssql';
  host: string;
  port: number;
  database: string;
  username: string;
  password: string;
  poolSize: number;
}

interface DatabaseConnection {
  connect(): Promise<void>;
  disconnect(): Promise<void>;
  query(sql: string, params: any[]): Promise<QueryResult>;
  getTables(): Promise<DatabaseTable[]>;
  getTableSchema(tableName: string): Promise<ColumnInfo[]>;
}

class ConnectionManager {
  private connections: Map<string, DatabaseConnection>;
  
  getConnection(type: string): DatabaseConnection;
  createConnection(config: DatabaseConfig): Promise<DatabaseConnection>;
  closeAll(): Promise<void>;
}
```

#### 3. Query Builder Service

Translates report JSON to SQL queries.

```typescript
interface QueryBuilderService {
  buildQuery(report: Report, userRole: string): string;
  validateReport(report: Report): ValidationResult;
  applyColumnPermissions(report: Report, role: string): Report;
}

interface ValidationResult {
  valid: boolean;
  errors: string[];
}

class SQLQueryBuilder implements QueryBuilderService {
  buildQuery(report: Report, userRole: string): string {
    // 1. Apply column permissions based on role
    // 2. Build SELECT clause with selected columns
    // 3. Build FROM clause with first table
    // 4. Build JOIN clauses
    // 5. Build WHERE clause from filters
    // 6. Apply LIMIT clause
    // 7. Return complete SQL string
  }
  
  validateReport(report: Report): ValidationResult {
    // Validate that:
    // - At least one table is selected
    // - All joins reference valid tables
    // - All filters reference valid columns
    // - Join columns have compatible types
  }
  
  applyColumnPermissions(report: Report, role: string): Report {
    // Filter out columns that the role cannot access
    // Return modified report with restricted columns removed
  }
}
```

#### 4. Report Manager

Handles report persistence and retrieval.

```typescript
interface ReportManager {
  saveReport(report: Report, userId: string): Promise<string>;
  loadReport(reportId: string): Promise<Report>;
  listReports(userId: string, role: string): Promise<ReportSummary[]>;
  deleteReport(reportId: string, userId: string): Promise<void>;
  reportExists(reportName: string): Promise<boolean>;
}

class FileSystemReportManager implements ReportManager {
  private reportsDir: string;
  
  async saveReport(report: Report, userId: string): Promise<string> {
    // 1. Generate unique ID if new report
    // 2. Add metadata (createdBy, createdAt, lastModified)
    // 3. Serialize to JSON
    // 4. Write to file system
    // 5. Return report ID
  }
  
  async loadReport(reportId: string): Promise<Report> {
    // 1. Read JSON file
    // 2. Parse and validate structure
    // 3. Return report object
  }
  
  async listReports(userId: string, role: string): Promise<ReportSummary[]> {
    // 1. Read all report files
    // 2. Filter based on role permissions
    // 3. Return summary information
  }
}
```

#### 5. Authentication Middleware

```typescript
interface AuthMiddleware {
  verifyToken(token: string): Promise<User>;
  requireRole(roles: string[]): ExpressMiddleware;
}

function authMiddleware(req: Request, res: Response, next: NextFunction) {
  // 1. Extract JWT from Authorization header
  // 2. Verify token signature
  // 3. Decode user information
  // 4. Attach user to request object
  // 5. Call next() or return 401
}

function requireRole(...roles: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    // 1. Check if user role is in allowed roles
    // 2. Call next() or return 403
  };
}
```

## Data Models

### Report JSON Structure

```json
{
  "id": "uuid-v4",
  "name": "Sales Report Q1",
  "createdBy": "user-id",
  "createdAt": "2024-01-15T10:30:00Z",
  "lastModified": "2024-01-16T14:20:00Z",
  "tables": [
    {
      "id": "table-1",
      "tableName": "orders",
      "position": { "x": 100, "y": 100 },
      "selectedColumns": ["order_id", "customer_id", "total_amount", "order_date"]
    },
    {
      "id": "table-2",
      "tableName": "customers",
      "position": { "x": 400, "y": 100 },
      "selectedColumns": ["customer_id", "customer_name", "email"]
    }
  ],
  "joins": [
    {
      "id": "join-1",
      "leftTableId": "table-1",
      "leftColumn": "customer_id",
      "rightTableId": "table-2",
      "rightColumn": "customer_id",
      "joinType": "INNER"
    }
  ],
  "filters": [
    {
      "id": "filter-1",
      "tableId": "table-1",
      "column": "order_date",
      "operator": "gte",
      "value": "2024-01-01"
    },
    {
      "id": "filter-2",
      "tableId": "table-1",
      "column": "total_amount",
      "operator": "gt",
      "value": 100
    }
  ],
  "rowLimit": 1000,
  "columnPermissions": [
    {
      "tableId": "table-2",
      "column": "email",
      "allowedRoles": ["developer", "admin"]
    }
  ]
}
```

### Database Configuration

```json
{
  "default": "postgres-main",
  "connections": {
    "postgres-main": {
      "type": "postgres",
      "host": "localhost",
      "port": 5432,
      "database": "analytics",
      "username": "dbuser",
      "password": "encrypted-password",
      "poolSize": 10
    },
    "mysql-legacy": {
      "type": "mysql",
      "host": "legacy-db.example.com",
      "port": 3306,
      "database": "legacy_data",
      "username": "readonly",
      "password": "encrypted-password",
      "poolSize": 5
    }
  }
}
```

### User Permissions Configuration

```json
{
  "roles": {
    "viewer": {
      "canCreateReports": false,
      "canEditReports": false,
      "canExecuteReports": true,
      "canViewReports": true
    },
    "developer": {
      "canCreateReports": true,
      "canEditReports": true,
      "canExecuteReports": true,
      "canViewReports": true
    },
    "admin": {
      "canCreateReports": true,
      "canEditReports": true,
      "canExecuteReports": true,
      "canViewReports": true,
      "canManagePermissions": true,
      "canManageUsers": true
    }
  }
}
```

## Correctness Properties


*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Table drag-and-drop adds to canvas

*For any* database table from the sidebar, when dragged onto the canvas, the canvas state should contain that table with a valid position and the table should be visually represented.

**Validates: Requirements 2.1**

### Property 2: Join creation requires valid tables

*For any* two tables on the canvas, creating a join operation between them should be possible, and the join should reference both table IDs correctly.

**Validates: Requirements 2.2**

### Property 3: Join validation enforces required fields

*For any* join creation attempt, if join columns or join type are missing, the system should reject the join and return a validation error.

**Validates: Requirements 2.3**

### Property 4: Filter addition to canvas tables

*For any* table on the canvas, adding a filter condition should succeed and the filter should be associated with the correct table ID.

**Validates: Requirements 2.4**

### Property 5: Filter syntax validation

*For any* filter with invalid syntax (malformed operators, incompatible value types), the system should reject the filter before adding it to the report configuration.

**Validates: Requirements 2.5**

### Property 6: Row limit configuration

*For any* valid positive integer row limit, setting it in the query controls should update the report configuration and persist the value.

**Validates: Requirements 3.2**

### Property 7: Row limit enforcement

*For any* query execution with a row limit set, the returned result set should never exceed the specified limit, regardless of how many rows match the query.

**Validates: Requirements 3.3**

### Property 8: Query execution displays results

*For any* valid report configuration, executing the query should produce a result object that contains columns, rows, and metadata, which is then displayed in the UI.

**Validates: Requirements 3.4**

### Property 9: Report serialization round-trip

*For any* valid report configuration, saving the report should serialize it to JSON, store it in the reports directory, and loading it back should produce an equivalent report object with all tables, joins, filters, and settings preserved.

**Validates: Requirements 4.1, 4.3, 4.5**

### Property 10: Unique report name validation

*For any* report save attempt, if a report with the same name already exists, the system should either reject the save or require explicit confirmation before overwriting.

**Validates: Requirements 4.2**

### Property 11: Database connection error handling

*For any* database connection failure (invalid credentials, unreachable host, wrong port), the system should catch the error and display a message containing the connection details and failure reason.

**Validates: Requirements 5.6**

### Property 12: Viewer role UI restrictions

*For any* user with viewer role, the UI should not display or allow access to the canvas, table drag-and-drop, report editing, or report saving features.

**Validates: Requirements 6.2, 6.3, 8.4**

### Property 13: Developer role full access

*For any* user with developer role, all report creation and editing features should be accessible, including canvas, drag-and-drop, joins, filters, and save functionality.

**Validates: Requirements 6.4**

### Property 14: Admin role permission management

*For any* user with admin role, all features available to developers should be accessible, plus additional permission configuration and user management features.

**Validates: Requirements 6.5**

### Property 15: API endpoint authorization

*For any* API endpoint and any authenticated user, the endpoint should verify the user's role and reject requests that the role is not authorized to make with a 403 status code.

**Validates: Requirements 6.6, 10.6**

### Property 16: Column permission configuration

*For any* report and any column, an admin should be able to set permissions that restrict which roles can view that column, and these permissions should be persisted with the report.

**Validates: Requirements 7.1, 7.4**

### Property 17: Column permission enforcement

*For any* report with column restrictions and any viewer user, executing the report should return results that exclude all columns marked as restricted for the viewer role.

**Validates: Requirements 7.2, 8.2**

### Property 18: Column permission updates apply immediately

*For any* report with column permissions, if an admin updates the permissions, all subsequent query executions by viewers should reflect the updated restrictions.

**Validates: Requirements 7.3**

### Property 19: Viewer report list display

*For any* user with viewer role, logging in should display a list of all saved reports that the viewer has permission to access.

**Validates: Requirements 8.1**

### Property 20: Viewer report execution with restrictions

*For any* report selected by a viewer, executing it should apply all column restrictions and return only the data the viewer is authorized to see in a formatted table.

**Validates: Requirements 8.3**

### Property 21: Accessibility contrast compliance

*For any* UI component with text and background colors, the contrast ratio should meet WCAG AA standards (minimum 4.5:1 for normal text, 3:1 for large text).

**Validates: Requirements 9.4**

## Error Handling

### Frontend Error Handling

1. **Network Errors**: Display user-friendly messages when API calls fail due to network issues
2. **Validation Errors**: Show inline validation messages for invalid filter syntax, missing join fields, etc.
3. **Authentication Errors**: Redirect to login page when JWT expires or is invalid
4. **Authorization Errors**: Display "Access Denied" message when user attempts unauthorized actions

### Backend Error Handling

1. **Database Connection Errors**: 
   - Catch connection failures and return 503 Service Unavailable
   - Log detailed error information for debugging
   - Return sanitized error message to client

2. **Query Execution Errors**:
   - Catch SQL syntax errors from malformed queries
   - Return 400 Bad Request with error details
   - Prevent SQL injection by using parameterized queries

3. **File System Errors**:
   - Handle missing report files gracefully
   - Catch write permission errors when saving reports
   - Return appropriate HTTP status codes

4. **Validation Errors**:
   - Validate all input data before processing
   - Return 400 Bad Request with specific validation messages
   - Use schema validation for JSON payloads

### Error Response Format

```typescript
interface ErrorResponse {
  error: {
    code: string;
    message: string;
    details?: any;
  };
}
```

## Testing Strategy

### Dual Testing Approach

The testing strategy employs both unit tests and property-based tests to ensure comprehensive coverage:

- **Unit tests** verify specific examples, edge cases, and error conditions
- **Property-based tests** verify universal properties across all inputs
- Together, they provide comprehensive coverage where unit tests catch concrete bugs and property tests verify general correctness

### Property-Based Testing

We will use **fast-check** (for TypeScript/JavaScript) as the property-based testing library. Each property test will:

- Run a minimum of 100 iterations with randomly generated inputs
- Be tagged with a comment referencing the design document property
- Tag format: `// Feature: database-report-builder, Property {number}: {property_text}`

**Example Property Test Structure:**

```typescript
import fc from 'fast-check';

// Feature: database-report-builder, Property 7: Row limit enforcement
test('query results never exceed specified row limit', () => {
  fc.assert(
    fc.property(
      fc.record({
        tables: fc.array(fc.string()),
        rowLimit: fc.integer({ min: 1, max: 10000 })
      }),
      async (report) => {
        const results = await executeQuery(report);
        expect(results.rows.length).toBeLessThanOrEqual(report.rowLimit);
      }
    ),
    { numRuns: 100 }
  );
});
```

### Unit Testing

Unit tests will focus on:

1. **Specific Examples**: Testing concrete scenarios like connecting to PostgreSQL, MySQL, Oracle, and MSSQL
2. **Edge Cases**: Empty table lists, reports with no filters, single-table queries
3. **Error Conditions**: Invalid credentials, malformed JSON, missing required fields
4. **Integration Points**: API endpoint responses, authentication middleware, database connection pooling

**Example Unit Test Structure:**

```typescript
describe('Database Connection Manager', () => {
  test('connects to PostgreSQL with valid credentials', async () => {
    const config = {
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      database: 'test_db',
      username: 'test_user',
      password: 'test_pass'
    };
    
    const connection = await connectionManager.createConnection(config);
    expect(connection).toBeDefined();
    expect(await connection.getTables()).toBeInstanceOf(Array);
  });
  
  test('handles connection failure gracefully', async () => {
    const config = {
      type: 'postgres',
      host: 'invalid-host',
      port: 5432,
      database: 'test_db',
      username: 'test_user',
      password: 'wrong_pass'
    };
    
    await expect(connectionManager.createConnection(config))
      .rejects.toThrow('Connection failed');
  });
});
```

### Test Coverage Goals

- **Backend**: Minimum 80% code coverage
- **Frontend Components**: Minimum 70% code coverage
- **Critical Paths**: 100% coverage for authentication, authorization, and query execution
- **Property Tests**: All 21 correctness properties must have corresponding property-based tests

### Testing Tools

- **Unit Testing**: Jest for both frontend and backend
- **Property-Based Testing**: fast-check
- **Integration Testing**: Supertest for API endpoints
- **E2E Testing**: Playwright or Cypress for critical user flows
- **Database Testing**: Use test containers or in-memory databases for isolation
