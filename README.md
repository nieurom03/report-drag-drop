# Database Report Builder

A web-based application that enables users to visually create, configure, and execute database queries across multiple database systems.

## Features

- Visual drag-and-drop query builder
- Support for PostgreSQL, MySQL, Oracle, and MSSQL databases
- Role-based access control (Viewer, Developer, Admin)
- Column-level permissions
- Report persistence and sharing
- Modern React-based UI with green accent theme

## Project Structure

```
database-report-builder/
├── backend/          # Express API server
│   ├── src/         # TypeScript source files
│   └── dist/        # Compiled JavaScript (generated)
├── frontend/        # React application
│   ├── src/         # React components and logic
│   └── dist/        # Production build (generated)
└── reports/         # Saved report JSON files (generated)
```

## Prerequisites

- Node.js 18+ and npm
- One or more supported databases (PostgreSQL, MySQL, Oracle, or MSSQL)

## Setup

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure environment variables:
   ```bash
   cp .env.example .env
   # Edit .env with your database credentials
   ```

4. Start development servers:
   ```bash
   npm run dev
   ```

   This will start:
   - Backend API server on http://localhost:5000
   - Frontend dev server on http://localhost:3000

## Development Scripts

- `npm run dev` - Start both frontend and backend in development mode
- `npm run dev:backend` - Start only backend server
- `npm run dev:frontend` - Start only frontend server
- `npm run build` - Build both frontend and backend for production
- `npm run test` - Run all tests
- `npm run test:backend` - Run backend tests
- `npm run test:frontend` - Run frontend tests

## Testing

The project uses Jest for unit testing and fast-check for property-based testing:

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch --workspace=backend
npm run test:watch --workspace=frontend
```

## Architecture

- **Frontend**: React 18 with TypeScript, React Flow for canvas, Vite for bundling
- **Backend**: Node.js with Express, TypeScript, multiple database drivers
- **Testing**: Jest + fast-check for comprehensive test coverage
- **Authentication**: JWT-based authentication
- **Storage**: File system for report persistence

## License

MIT
