import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { authenticate, authorize } from './middleware/auth.js';
import { errorHandler } from './middleware/error.js';
import { logAudit } from './middleware/audit.js';
import {
  AuthController,
  DashboardController,
  VehicleController,
  DriverController,
  TripController,
  MaintenanceController,
  ExpenseController
} from './controllers/fleet.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Public Routes
app.post('/api/auth/register', AuthController.register);
app.post('/api/auth/login', AuthController.login);
app.post('/api/auth/refresh', AuthController.refreshToken);
app.post('/api/auth/forgot-password', AuthController.forgotPassword);
app.post('/api/auth/reset-password', AuthController.resetPassword);

// Protected Routes (JWT required)
app.use(authenticate as any);

app.post('/api/auth/logout', AuthController.logout);
app.get('/api/auth/profile', AuthController.getProfile);

// Dashboard & Metrics
app.get('/api/dashboard/kpis', DashboardController.getKPIs);

// Vehicle Endpoints
app.get('/api/vehicles', VehicleController.getAll);
app.get('/api/vehicles/:id', VehicleController.getById);
app.post('/api/vehicles', authorize(['Admin', 'FleetManager']), logAudit('CREATE_VEHICLE'), VehicleController.create);
app.put('/api/vehicles/:id', authorize(['Admin', 'FleetManager']), logAudit('UPDATE_VEHICLE'), VehicleController.update);
app.delete('/api/vehicles/:id', authorize(['Admin']), logAudit('DELETE_VEHICLE'), VehicleController.delete);
app.get('/api/vehicles/:id/predict', VehicleController.predictMaintenance);

// Driver Endpoints
app.get('/api/drivers', DriverController.getAll);
app.get('/api/drivers/:id', DriverController.getById);
app.post('/api/drivers', authorize(['Admin', 'FleetManager', 'SafetyOfficer']), logAudit('CREATE_DRIVER'), DriverController.create);
app.put('/api/drivers/:id', authorize(['Admin', 'FleetManager', 'SafetyOfficer']), logAudit('UPDATE_DRIVER'), DriverController.update);
app.delete('/api/drivers/:id', authorize(['Admin']), logAudit('DELETE_DRIVER'), DriverController.delete);

// Trip Endpoints
app.get('/api/trips', TripController.getAll);
app.post('/api/trips', authorize(['Admin', 'FleetManager']), logAudit('CREATE_TRIP'), TripController.create);
app.post('/api/trips/:id/dispatch', authorize(['Admin', 'FleetManager']), logAudit('DISPATCH_TRIP'), TripController.dispatch);
app.post('/api/trips/:id/complete', authorize(['Admin', 'FleetManager']), logAudit('COMPLETE_TRIP'), TripController.complete);
app.post('/api/trips/:id/cancel', authorize(['Admin', 'FleetManager']), logAudit('CANCEL_TRIP'), TripController.cancel);

// Maintenance Endpoints
app.get('/api/maintenance', MaintenanceController.getAll);
app.post('/api/maintenance', authorize(['Admin', 'FleetManager']), logAudit('CREATE_MAINTENANCE'), MaintenanceController.create);
app.post('/api/maintenance/:id/complete', authorize(['Admin', 'FleetManager']), logAudit('COMPLETE_MAINTENANCE'), MaintenanceController.complete);

// Expense Endpoints
app.get('/api/expenses', ExpenseController.getAll);
app.post('/api/expenses', authorize(['Admin', 'FleetManager', 'FinancialAnalyst']), logAudit('CREATE_EXPENSE'), ExpenseController.create);

// Global Error Handler Middleware
app.use(errorHandler as any);

app.listen(PORT, () => {
  console.log(`TransitOps API is running on port ${PORT}`);
});

export default app;
