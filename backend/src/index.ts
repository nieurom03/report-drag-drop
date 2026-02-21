import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { ConnectionManager } from './database/ConnectionManager';
import { authMiddleware } from './auth/middleware';

// Import route handlers
import authRoutes from './routes/auth';
import tablesRoutes from './routes/tables';
import reportsRoutes from './routes/reports';
import queryRoutes from './routes/query';
import permissionsRoutes from './routes/permissions';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 6000;

// Initialize connection manager
export const connectionManager = new ConnectionManager();

// Configure middleware
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok' });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/tables', authMiddleware, tablesRoutes);
app.use('/api/reports', authMiddleware, reportsRoutes);
app.use('/api/query', authMiddleware, queryRoutes);
app.use('/api/permissions', authMiddleware, permissionsRoutes);

// Global error handling middleware
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error('Error:', err);
  
  res.status(500).json({
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: err.message || 'An unexpected error occurred',
    },
  });
});

// 404 handler
app.use((_req: Request, res: Response) => {
  res.status(404).json({
    error: {
      code: 'NOT_FOUND',
      message: 'Endpoint not found',
    },
  });
});

// Initialize database connection on startup
async function initializeApp() {
  try {
    await connectionManager.loadDefaultConnection();
    console.log('Database connection initialized');
  } catch (error) {
    console.error('Failed to initialize database connection:', error);
    // Continue running even if database connection fails
  }
}

// Only start server if this file is run directly
if (require.main === module) {
  initializeApp().then(() => {
    app.listen(PORT, () => {
      console.log(`Backend server running on port ${PORT}`);
    });
  });
}

export default app;
