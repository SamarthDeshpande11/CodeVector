import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import productRoutes from './routes/product.routes';
import { errorHandler } from './middleware/error.middleware';

// Initialize dotenv configuration
dotenv.config();

const app = express();

// Standard middleware setup
app.use(cors());
app.use(express.json());

// Routes
app.use('/products', productRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Global error handler (must be registered after all routes)
app.use(errorHandler);

export default app;
