# Implementation Plan: Database Report Builder

## Overview

This implementation plan breaks down the Database Report Builder into incremental coding tasks. The approach follows a bottom-up strategy: starting with backend infrastructure (database connections, API foundation), then building core business logic (query builder, report manager), followed by frontend components, and finally integration and testing.

Each task builds on previous work, ensuring no orphaned code. Testing tasks are marked as optional with `*` to allow for faster MVP delivery while maintaining the option for comprehensive test coverage.

## Tasks

- [ ] 1. Set up project structure and dependencies
  - Create monorepo structure with separate frontend and backend directories
  - Initialize TypeScript configuration for both frontend and backend
  - Install core dependencies: Express, React, database drivers (pg, mysql2, mssql, oracledb)
  - Install testing dependencies: Jest, fast-check, Supertest
  - Set up build scripts and development environment
  - Create .env.example file for configuration
  - _Requirements: 10.1_

- [x] 2. Implement database connection manager
  - [x] 2.1 Create database configuration interface and types
    - Define DatabaseConfig, DatabaseConnection, and ConnectionManager interfaces
    - Create types for different database systems (PostgreSQL, MySQL, Oracle, MSSQL)
    - _Requirements: 5.1, 5.2, 5.3, 5.4_
  
  - [x] 2.2 Implement PostgreSQL connection adapter
    - Create PostgresConnection class implementing DatabaseConnection interface
    - Implement connect(), disconnect(), query(), getTables(), and getTableSchema() methods
    - Use connection pooling with pg library
    - _Requirements: 5.1_
  
  - [x] 2.3 Implement MySQL connection adapter
    - Create MySQLConnection class implementing DatabaseConnection interface
    - Implement all required methods using mysql2 library
    - _Requirements: 5.2_
  
  - [x] 2.4 Implement MSSQL connection adapter
    - Create MSSQLConnection class implementing DatabaseConnection interface
    - Implement all required methods using mssql library
    - _Requirements: 5.4_
  
  - [x] 2.5 Implement Oracle connection adapter
    - Create OracleConnection class implementing DatabaseConnection interface
    - Implement all required methods using oracledb library
    - _Requirements: 5.3_
  
  - [x] 2.6 Implement ConnectionManager class
    - Create connection factory that instantiates correct adapter based on database type
    - Implement connection pooling and lifecycle management
    - Load default database connection from configuration on startup
    - _Requirements: 5.5_
  
  - [ ]* 2.7 Write unit tests for database connections
    - Test successful connections to each database type
    - Test connection failure handling
    - Test getTables() returns array of tables
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.6_
  
  - [ ]* 2.8 Write property test for connection error handling
    - **Property 11: Database connection error handling**
    - **Validates: Requirements 5.6**

- [x] 3. Implement query builder service
  - [x] 3.1 Create report data models and interfaces
    - Define Report, CanvasTable, Join, Filter, ColumnPermission interfaces
    - Create validation schemas for each model
    - _Requirements: 2.1, 2.2, 2.4, 4.1_
  
  - [x] 3.2 Implement SQL query builder core logic
    - Create SQLQueryBuilder class
    - Implement buildQuery() method that generates SQL from Report object
    - Handle SELECT clause with selected columns
    - Handle FROM clause with first table
    - _Requirements: 2.1, 3.3_
  
  - [x] 3.3 Implement JOIN clause generation
    - Add logic to buildQuery() for generating JOIN statements
    - Support INNER, LEFT, RIGHT, and FULL join types
    - Handle multiple joins in correct order
    - _Requirements: 2.2, 2.3_
  
  - [x] 3.4 Implement WHERE clause generation from filters
    - Add filter translation logic to buildQuery()
    - Support operators: eq, ne, gt, lt, gte, lte, like, in
    - Use parameterized queries to prevent SQL injection
    - _Requirements: 2.4, 2.5_
  
  - [x] 3.5 Implement LIMIT clause and row limit enforcement
    - Add LIMIT clause to generated SQL based on report.rowLimit
    - Ensure limit is always applied when specified
    - _Requirements: 3.2, 3.3_
  
  - [x] 3.6 Implement report validation logic
    - Create validateReport() method
    - Validate at least one table is selected
    - Validate all joins reference valid tables
    - Validate all filters reference valid columns
    - Validate join columns exist in respective tables
    - _Requirements: 2.3, 2.5_
  
  - [x] 3.7 Implement column permission filtering
    - Create applyColumnPermissions() method
    - Filter out restricted columns based on user role
    - Return modified report with only allowed columns
    - _Requirements: 7.1, 7.2, 7.4_
  
  - [ ]* 3.8 Write unit tests for query builder
    - Test simple single-table query generation
    - Test query with joins
    - Test query with filters
    - Test query with row limit
    - Test validation catches invalid reports
    - _Requirements: 2.1, 2.2, 2.4, 3.3_
  
  - [ ]* 3.9 Write property test for join validation
    - **Property 3: Join validation enforces required fields**
    - **Validates: Requirements 2.3**
  
  - [ ]* 3.10 Write property test for filter validation
    - **Property 5: Filter syntax validation**
    - **Validates: Requirements 2.5**
  
  - [ ]* 3.11 Write property test for row limit enforcement
    - **Property 7: Row limit enforcement**
    - **Validates: Requirements 3.3**
  
  - [ ]* 3.12 Write property test for column permission enforcement
    - **Property 17: Column permission enforcement**
    - **Validates: Requirements 7.2, 8.2**

- [x] 4. Implement report manager
  - [x] 4.1 Create FileSystemReportManager class
    - Implement saveReport() method to write JSON files
    - Implement loadReport() method to read JSON files
    - Implement listReports() method to scan reports directory
    - Implement deleteReport() method
    - Implement reportExists() method for duplicate checking
    - Add metadata (createdBy, createdAt, lastModified) to reports
    - _Requirements: 4.1, 4.2, 4.3_
  
  - [ ]* 4.2 Write unit tests for report manager
    - Test saving a new report
    - Test loading an existing report
    - Test listing all reports
    - Test deleting a report
    - Test duplicate name detection
    - _Requirements: 4.1, 4.2, 4.3_
  
  - [ ]* 4.3 Write property test for report serialization round-trip
    - **Property 9: Report serialization round-trip**
    - **Validates: Requirements 4.1, 4.3, 4.5**
  
  - [ ]* 4.4 Write property test for unique report name validation
    - **Property 10: Unique report name validation**
    - **Validates: Requirements 4.2**

- [x] 5. Checkpoint - Backend core functionality complete
  - Ensure all tests pass, ask the user if questions arise.

- [x] 6. Implement authentication and authorization
  - [x] 6.1 Create user and role data models
    - Define User interface with id, username, and role
    - Define role permissions configuration
    - Load roles configuration from file
    - _Requirements: 6.1_
  
  - [x] 6.2 Implement JWT authentication middleware
    - Create authMiddleware function to verify JWT tokens
    - Extract user information from token
    - Attach user to request object
    - Return 401 for invalid or missing tokens
    - _Requirements: 6.6, 10.6_
  
  - [x] 6.3 Implement role-based authorization middleware
    - Create requireRole() middleware factory
    - Check user role against allowed roles
    - Return 403 for unauthorized access
    - _Requirements: 6.2, 6.3, 6.4, 6.5, 6.6_
  
  - [ ]* 6.4 Write unit tests for authentication
    - Test valid JWT token is accepted
    - Test invalid JWT token is rejected
    - Test missing token returns 401
    - _Requirements: 6.6, 10.6_
  
  - [ ]* 6.5 Write property test for API endpoint authorization
    - **Property 15: API endpoint authorization**
    - **Validates: Requirements 6.6, 10.6**

- [x] 7. Implement REST API endpoints
  - [x] 7.1 Create Express app and configure middleware
    - Set up Express server
    - Configure CORS, body parser, and error handling
    - Set up authentication middleware
    - _Requirements: 10.1_
  
  - [x] 7.2 Implement authentication endpoints
    - POST /api/auth/login - authenticate user and return JWT
    - POST /api/auth/logout - invalidate token
    - GET /api/auth/me - return current user info
    - _Requirements: 6.1_
  
  - [x] 7.3 Implement tables endpoint
    - GET /api/tables - return list of tables from connected database
    - Require authentication
    - Use ConnectionManager to get tables
    - _Requirements: 1.1, 5.7, 10.2_
  
  - [x] 7.4 Implement reports endpoints
    - GET /api/reports - list all reports (filtered by role)
    - GET /api/reports/:id - load specific report
    - POST /api/reports - save new report (developer/admin only)
    - PUT /api/reports/:id - update report (developer/admin only)
    - DELETE /api/reports/:id - delete report (developer/admin only)
    - Apply role-based authorization to each endpoint
    - _Requirements: 4.2, 4.3, 6.2, 6.3, 6.4, 6.5, 8.1, 10.3_
  
  - [x] 7.5 Implement query execution endpoint
    - POST /api/query/execute - execute report query
    - Apply column permissions based on user role
    - Use QueryBuilder to generate SQL
    - Use ConnectionManager to execute query
    - Return results with metadata
    - _Requirements: 3.4, 7.2, 8.2, 8.3, 10.4_
  
  - [x] 7.6 Implement permissions endpoints
    - GET /api/permissions/:reportId - get column permissions for report (admin only)
    - PUT /api/permissions/:reportId - update column permissions (admin only)
    - _Requirements: 7.1, 7.3, 7.4, 10.5_
  
  - [ ]* 7.7 Write integration tests for API endpoints
    - Test each endpoint with valid requests
    - Test authentication requirements
    - Test authorization for different roles
    - Test error responses
    - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5_

- [x] 8. Checkpoint - Backend API complete
  - Ensure all tests pass, ask the user if questions arise.

- [x] 9. Set up frontend React application
  - [x] 9.1 Create React app structure
    - Initialize React app with TypeScript
    - Set up routing with React Router
    - Configure Axios for API calls
    - Set up Context API for state management
    - _Requirements: 10.1_
  
  - [x] 9.2 Create authentication context and hooks
    - Create AuthContext for managing user state
    - Implement login, logout, and token management
    - Create useAuth hook for components
    - Implement protected route component
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5_
  
  - [x] 9.3 Implement theme and styling system
    - Create theme configuration with green accent colors
    - Set up CSS modules or styled-components
    - Create reusable UI components (buttons, inputs, cards)
    - Ensure WCAG AA contrast compliance
    - _Requirements: 9.1, 9.4_
  
  - [ ]* 9.4 Write property test for accessibility contrast
    - **Property 21: Accessibility contrast compliance**
    - **Validates: Requirements 9.4**

- [x] 10. Implement Table Sidebar component
  - [x] 10.1 Create TableSidebar component
    - Fetch tables from /api/tables on mount
    - Display tables in a scrollable list
    - Implement drag start handler for tables
    - Show loading state while fetching
    - Show empty state when no tables available
    - _Requirements: 1.1, 1.3, 1.4_
  
  - [ ]* 10.2 Write unit tests for TableSidebar
    - Test tables are displayed after loading
    - Test empty state is shown when no tables
    - Test drag start is triggered correctly
    - _Requirements: 1.1, 1.3_

- [x] 11. Implement Canvas component
  - [x] 11.1 Create Canvas component with drag-and-drop
    - Set up React DnD or React Flow for canvas
    - Implement drop handler to add tables to canvas
    - Render tables as draggable nodes on canvas
    - Store canvas state (tables, positions) in report object
    - _Requirements: 2.1_
  
  - [x] 11.2 Implement join creation UI
    - Add UI to connect two tables with a line/edge
    - Show modal/form to configure join (columns, type)
    - Validate join has required fields before saving
    - Store joins in report object
    - _Requirements: 2.2, 2.3_
  
  - [x] 11.3 Implement filter creation UI
    - Add button to each table node to add filters
    - Show modal/form to configure filter (column, operator, value)
    - Validate filter syntax before saving
    - Store filters in report object
    - Display active filters on table nodes
    - _Requirements: 2.4, 2.5_
  
  - [ ]* 11.4 Write property test for table drag-and-drop
    - **Property 1: Table drag-and-drop adds to canvas**
    - **Validates: Requirements 2.1**
  
  - [ ]* 11.5 Write property test for join creation
    - **Property 2: Join creation requires valid tables**
    - **Validates: Requirements 2.2**
  
  - [ ]* 11.6 Write property test for filter addition
    - **Property 4: Filter addition to canvas tables**
    - **Validates: Requirements 2.4**

- [x] 12. Implement Query Controls component
  - [x] 12.1 Create QueryControls component
    - Add input field for row limit configuration
    - Add "Execute Query" button
    - Add "Save Report" button (hidden for viewers)
    - Position controls above canvas
    - _Requirements: 3.1, 3.2, 3.5_
  
  - [x] 12.2 Implement query execution logic
    - Call /api/query/execute with current report
    - Handle loading state during execution
    - Handle errors and display error messages
    - Pass results to ResultsDisplay component
    - _Requirements: 3.4_
  
  - [x] 12.3 Implement report save logic
    - Show modal to enter report name
    - Call /api/reports POST or PUT endpoint
    - Handle duplicate name confirmation
    - Show success/error messages
    - _Requirements: 4.2, 4.3, 4.4_
  
  - [ ]* 12.4 Write property test for row limit configuration
    - **Property 6: Row limit configuration**
    - **Validates: Requirements 3.2**
  
  - [ ]* 12.5 Write property test for query execution displays results
    - **Property 8: Query execution displays results**
    - **Validates: Requirements 3.4**

- [x] 13. Implement Results Display component
  - [x] 13.1 Create ResultsDisplay component
    - Display query results in a table format
    - Show column headers
    - Show row data
    - Display row count and execution time
    - Handle empty results
    - Show loading spinner during execution
    - _Requirements: 3.4, 8.3_
  
  - [ ]* 13.2 Write unit tests for ResultsDisplay
    - Test results are displayed correctly
    - Test empty state is shown
    - Test loading state is shown
    - _Requirements: 3.4, 8.3_

- [x] 14. Implement Report List component for viewers
  - [x] 14.1 Create ReportList component
    - Fetch reports from /api/reports
    - Display reports in a list or grid
    - Add click handler to execute report
    - Show report metadata (name, created date, etc.)
    - _Requirements: 8.1_
  
  - [x] 14.2 Implement viewer report execution
    - When report is selected, call /api/query/execute
    - Display results in ResultsDisplay component
    - Ensure column restrictions are applied server-side
    - _Requirements: 8.2, 8.3_
  
  - [ ]* 14.3 Write property test for viewer report list display
    - **Property 19: Viewer report list display**
    - **Validates: Requirements 8.1**
  
  - [ ]* 14.4 Write property test for viewer report execution
    - **Property 20: Viewer report execution with restrictions**
    - **Validates: Requirements 8.3**

- [x] 15. Implement role-based UI rendering
  - [x] 15.1 Create role-based routing and component visibility
    - Show Canvas and QueryControls for developer/admin roles
    - Show ReportList for viewer role
    - Hide save/edit buttons for viewer role
    - Implement navigation based on role
    - _Requirements: 6.2, 6.3, 6.4, 6.5_
  
  - [ ]* 15.2 Write property test for viewer role UI restrictions
    - **Property 12: Viewer role UI restrictions**
    - **Validates: Requirements 6.2, 6.3, 8.4**
  
  - [ ]* 15.3 Write property test for developer role access
    - **Property 13: Developer role full access**
    - **Validates: Requirements 6.4**
  
  - [ ]* 15.4 Write property test for admin role access
    - **Property 14: Admin role permission management**
    - **Validates: Requirements 6.5**

- [x] 16. Implement column permission management UI (admin only)
  - [x] 16.1 Create PermissionsManager component
    - Show list of columns in report
    - Add checkboxes to restrict columns for viewer role
    - Call /api/permissions/:reportId PUT endpoint to save
    - Only accessible to admin role
    - _Requirements: 7.1, 7.4_
  
  - [ ]* 16.2 Write property test for column permission configuration
    - **Property 16: Column permission configuration**
    - **Validates: Requirements 7.1, 7.4**
  
  - [ ]* 16.3 Write property test for permission updates
    - **Property 18: Column permission updates apply immediately**
    - **Validates: Requirements 7.3**

- [x] 17. Checkpoint - Frontend components complete
  - Ensure all tests pass, ask the user if questions arise.

- [x] 18. Integration and final wiring
  - [x] 18.1 Connect all frontend components
    - Wire Canvas, TableSidebar, QueryControls, and ResultsDisplay together
    - Implement state management for report object
    - Ensure data flows correctly between components
    - _Requirements: 2.1, 2.2, 2.4, 3.4_
  
  - [x] 18.2 Implement error boundaries and global error handling
    - Add React error boundaries
    - Implement global error toast/notification system
    - Handle API errors consistently
    - _Requirements: 5.6_
  
  - [x] 18.3 Add loading states and optimistic UI updates
    - Show loading indicators during API calls
    - Implement optimistic updates for better UX
    - Handle race conditions
    - _Requirements: 1.2_
  
  - [ ]* 18.4 Write end-to-end integration tests
    - Test complete report creation flow
    - Test report execution flow
    - Test viewer access restrictions
    - Test admin permission management
    - _Requirements: 2.1, 2.2, 2.4, 3.4, 4.3, 6.2, 6.3, 7.1, 8.1, 8.2_

- [x] 19. Final checkpoint - Complete system integration
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP delivery
- Each task references specific requirements for traceability
- Property-based tests validate universal correctness properties with 100+ iterations
- Unit tests validate specific examples and edge cases
- The implementation follows a bottom-up approach: backend infrastructure → business logic → frontend components → integration
- Database connection adapters can be implemented in parallel (tasks 2.2-2.5)
- Frontend components can be developed in parallel after task 9 is complete
