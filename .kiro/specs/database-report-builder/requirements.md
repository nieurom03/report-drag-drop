# Requirements Document

## Introduction

The Database Report Builder is a web-based application that enables users to visually create, configure, and execute database queries across multiple database systems. The system provides a drag-and-drop interface for building reports by selecting tables, defining joins, and applying filters. It supports role-based access control to manage permissions for viewing and editing reports.

## Glossary

- **Report_Builder**: The main application system that provides visual query building capabilities
- **Canvas**: The visual workspace where users drag tables and configure query operations
- **Table_Sidebar**: The left-side navigation panel displaying available database tables
- **Report**: A saved query configuration stored as JSON, including tables, joins, filters, and display settings
- **Viewer**: A user role with read-only access to saved reports and restricted column visibility
- **Admin**: A user role with full system configuration and permission management capabilities
- **Developer**: A user role with full report creation and editing capabilities
- **Join_Operation**: A database join configuration between two tables on the canvas
- **Filter_Condition**: A WHERE clause condition applied to query results
- **Column_Permission**: Access control rule restricting which columns a viewer role can see
- **Database_Connection**: Configuration for connecting to PostgreSQL, MySQL, Oracle, or MSSQL databases
- **Query_Executor**: The component responsible for executing configured queries against the database

## Requirements

### Requirement 1: Table Selection Interface

**User Story:** As a developer, I want to see all available database tables in a sidebar, so that I can select tables to include in my report.

#### Acceptance Criteria

1. WHEN the application loads, THE Table_Sidebar SHALL display a list of all tables from the connected database
2. WHEN a database connection is established, THE Report_Builder SHALL retrieve the table list within 3 seconds
3. WHEN the table list is empty, THE Table_Sidebar SHALL display a message indicating no tables are available
4. THE Table_Sidebar SHALL remain visible on the left side of the interface at all times

### Requirement 2: Visual Query Building

**User Story:** As a developer, I want to drag tables onto a canvas and configure joins and filters, so that I can visually build complex database queries.

#### Acceptance Criteria

1. WHEN a developer drags a table from the sidebar, THE Canvas SHALL accept the table and display it as a visual element
2. WHEN two tables are on the canvas, THE Report_Builder SHALL allow the developer to create a join operation between them
3. WHEN a join operation is created, THE Report_Builder SHALL require the developer to specify join columns and join type
4. WHEN a table is on the canvas, THE Report_Builder SHALL allow the developer to add filter conditions to that table
5. WHEN a filter condition is added, THE Report_Builder SHALL validate the filter syntax before accepting it
6. THE Canvas SHALL display all tables, joins, and filters in a clear visual representation

### Requirement 3: Query Execution Controls

**User Story:** As a developer, I want to configure query execution parameters before running a query, so that I can control the result set size and preview data efficiently.

#### Acceptance Criteria

1. THE Report_Builder SHALL provide controls above the canvas for configuring query execution
2. WHEN configuring a query, THE Report_Builder SHALL allow the developer to specify the maximum number of rows to return
3. WHEN the row limit is set, THE Query_Executor SHALL enforce this limit when executing the query
4. WHEN a query is executed, THE Report_Builder SHALL display the results within the interface
5. THE Report_Builder SHALL provide a button to execute the configured query

### Requirement 4: Report Persistence

**User Story:** As a developer, I want to save my report configurations, so that I can reuse them and share them with other users.

#### Acceptance Criteria

1. WHEN a developer saves a report, THE Report_Builder SHALL serialize the configuration to JSON format
2. WHEN saving a report, THE Report_Builder SHALL require a unique report name
3. WHEN a report is saved, THE Report_Builder SHALL store the JSON file in the designated reports directory
4. WHEN a report name already exists, THE Report_Builder SHALL prompt the developer to confirm overwriting
5. THE Report_Builder SHALL include all tables, joins, filters, and display settings in the saved JSON

### Requirement 5: Multi-Database Support

**User Story:** As an admin, I want to connect to different database systems, so that I can build reports across PostgreSQL, MySQL, Oracle, and MSSQL databases.

#### Acceptance Criteria

1. THE Database_Connection SHALL support PostgreSQL database connections
2. THE Database_Connection SHALL support MySQL database connections
3. THE Database_Connection SHALL support Oracle database connections
4. THE Database_Connection SHALL support MSSQL database connections
5. WHEN the application starts, THE Report_Builder SHALL establish a connection to the default configured database
6. WHEN a database connection fails, THE Report_Builder SHALL display a clear error message with connection details
7. THE Report_Builder SHALL provide an API endpoint that returns the list of tables for the connected database

### Requirement 6: Role-Based Access Control

**User Story:** As an admin, I want to configure role-based permissions, so that I can control who can create reports versus who can only view them.

#### Acceptance Criteria

1. THE Report_Builder SHALL support three user roles: viewer, admin, and developer
2. WHEN a user with viewer role logs in, THE Report_Builder SHALL display only the saved reports list
3. WHEN a user with viewer role logs in, THE Report_Builder SHALL prevent access to the canvas and report editing features
4. WHEN a user with developer role logs in, THE Report_Builder SHALL provide full access to create and edit reports
5. WHEN a user with admin role logs in, THE Report_Builder SHALL provide access to all features including permission configuration
6. THE Report_Builder SHALL enforce role permissions on all API endpoints

### Requirement 7: Column-Level Permissions

**User Story:** As an admin, I want to configure column-level permissions for viewer roles, so that I can restrict sensitive data visibility.

#### Acceptance Criteria

1. WHEN an admin configures a report, THE Report_Builder SHALL allow setting column permissions for the viewer role
2. WHEN a viewer accesses a report, THE Query_Executor SHALL exclude columns that the viewer role cannot access
3. WHEN column permissions are updated, THE Report_Builder SHALL apply the changes to all subsequent viewer queries
4. THE Report_Builder SHALL maintain a mapping of reports to restricted columns for the viewer role

### Requirement 8: Viewer Report Interface

**User Story:** As a viewer, I want to see a list of available reports and execute them, so that I can access the data I'm authorized to see.

#### Acceptance Criteria

1. WHEN a viewer logs in, THE Report_Builder SHALL display a list of all saved reports
2. WHEN a viewer selects a report, THE Report_Builder SHALL execute the query with viewer role column restrictions applied
3. WHEN a viewer executes a report, THE Report_Builder SHALL display the results in a readable table format
4. THE Report_Builder SHALL prevent viewers from modifying or saving report configurations

### Requirement 9: User Interface Theme

**User Story:** As a user, I want a clean and modern interface with consistent theming, so that the application is pleasant to use and visually coherent.

#### Acceptance Criteria

1. THE Report_Builder SHALL use green accent colors throughout the interface
2. THE Report_Builder SHALL provide a clean sidebar navigation pattern
3. THE Report_Builder SHALL maintain visual consistency across all interface components
4. THE Report_Builder SHALL ensure sufficient contrast for accessibility compliance
5. THE Report_Builder SHALL use a modern, professional design aesthetic

### Requirement 10: API Architecture

**User Story:** As a system architect, I want a clear separation between frontend and backend, so that the system is maintainable and scalable.

#### Acceptance Criteria

1. THE Report_Builder SHALL provide a REST API for all backend operations
2. THE Report_Builder SHALL provide an API endpoint to retrieve the list of database tables
3. THE Report_Builder SHALL provide API endpoints for saving and loading reports
4. THE Report_Builder SHALL provide API endpoints for executing queries
5. THE Report_Builder SHALL provide API endpoints for managing user permissions
6. WHEN API requests are made, THE Report_Builder SHALL validate user authentication and authorization
