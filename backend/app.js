import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.js';
import { testDbConnection } from './config/db.js';
import { errorHandler, notFoundHandler } from './middleware/errorMiddleware.js';
import { requestContext } from './middleware/requestContext.js';
import authRoutes from './routes/authRoutes.js';
import hospitalRoutes from './routes/hospitalRoutes.js';
import doctorRoutes from './routes/doctorRoutes.js';
import patientRoutes from './routes/patientRoutes.js';
import appointmentRoutes from './routes/appointmentRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import contactRoutes from './routes/contactRoutes.js';

const app = express();

app.use(requestContext);
app.use(helmet());
app.use(
  cors({
    origin: env.corsOrigin.split(',').map((o) => o.trim()),
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));
app.use('/api', (_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  next();
});

app.get('/api/health/live', (_req, res) => {
  res.status(200).json({
    success: true,
    service: 'MediRescue API',
    status: 'alive',
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/health', async (_req, res) => {
  try {
    const dbInfo = await testDbConnection();
    res.status(200).json({
      success: true,
      service: 'MediRescue API',
      database: 'connected',
      timestamp: dbInfo?.server_time || new Date().toISOString(),
    });
  } catch (err) {
    res.status(503).json({
      success: false,
      service: 'MediRescue API',
      database: 'disconnected',
      message: err.message,
    });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/hospitals', hospitalRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/contact', contactRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
