import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth.js';
import { UserRepository, VehicleRepository, DriverRepository, TripRepository, MaintenanceRepository, ExpenseRepository, FuelLogRepository } from '../repositories/index.js';
import { TripService, MaintenanceService, AIService } from '../services/business.js';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../utils/token.js';
import { Exporter } from '../utils/exporter.js';
import { sendMail } from '../config/mail.js';
import { Role, VehicleStatus, DriverStatus, TripStatus, MaintenanceStatus, ExpenseCategory } from '@prisma/client';
import bcrypt from 'bcryptjs';
import prisma from '../config/db.js';

export class AuthController {
  static async register(req: AuthenticatedRequest, res: Response) {
    try {
      const { email, password, name, role } = req.body;
      const existing = await UserRepository.findByEmail(email);
      if (existing) return res.status(400).json({ error: 'User already exists' });

      const salt = bcrypt.genSaltSync(10);
      const passwordHash = bcrypt.hashSync(password, salt);

      const user = await UserRepository.create({
        email,
        passwordHash,
        name,
        role: role as Role || Role.FleetManager,
      });

      res.status(201).json({ id: user.id, email: user.email, name: user.name, role: user.role });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  static async login(req: AuthenticatedRequest, res: Response) {
    try {
      const { email, password } = req.body;
      const user = await UserRepository.findByEmail(email);
      if (!user) return res.status(401).json({ error: 'Invalid email or password' });

      const matches = bcrypt.compareSync(password, user.passwordHash);
      if (!matches) return res.status(401).json({ error: 'Invalid email or password' });

      const payload = { id: user.id, email: user.email, role: user.role };
      const accessToken = generateAccessToken(payload);
      const refreshToken = generateRefreshToken(payload);

      await UserRepository.update(user.id, { refreshToken });

      res.json({
        accessToken,
        refreshToken,
        user: { id: user.id, email: user.email, name: user.name, role: user.role },
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  static async refreshToken(req: AuthenticatedRequest, res: Response) {
    try {
      const { token } = req.body;
      if (!token) return res.status(400).json({ error: 'Refresh token required' });

      const payload = verifyRefreshToken(token);
      const user = await UserRepository.findById(payload.id);
      if (!user || user.refreshToken !== token) {
        return res.status(403).json({ error: 'Invalid refresh token' });
      }

      const newAccessToken = generateAccessToken({ id: user.id, email: user.email, role: user.role });
      res.json({ accessToken: newAccessToken });
    } catch (err: any) {
      res.status(403).json({ error: 'Invalid or expired refresh token' });
    }
  }

  static async logout(req: AuthenticatedRequest, res: Response) {
    try {
      if (req.user?.id) {
        await UserRepository.update(req.user.id, { refreshToken: null });
      }
      res.json({ message: 'Logged out successfully' });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  static async getProfile(req: AuthenticatedRequest, res: Response) {
    try {
      if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
      const user = await UserRepository.findById(req.user.id);
      if (!user) return res.status(404).json({ error: 'User not found' });
      res.json({ id: user.id, email: user.email, name: user.name, role: user.role });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  static async forgotPassword(req: AuthenticatedRequest, res: Response) {
    try {
      const { email } = req.body;
      const user = await UserRepository.findByEmail(email);
      if (!user) return res.status(404).json({ error: 'User not found' });

      // In real app, send a secure signed token link
      const success = await sendMail(
        email,
        'TransitOps Password Reset Request',
        `Hello ${user.name},\n\nYou requested a password reset. Please use token 'MOCK-RESET-TOKEN' to reset your password.`
      );
      res.json({ message: 'Reset email dispatched if account exists.' });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  static async resetPassword(req: AuthenticatedRequest, res: Response) {
    try {
      const { email, password } = req.body;
      const user = await UserRepository.findByEmail(email);
      if (!user) return res.status(404).json({ error: 'User not found' });

      const salt = bcrypt.genSaltSync(10);
      const passwordHash = bcrypt.hashSync(password, salt);
      await UserRepository.update(user.id, { passwordHash });

      res.json({ message: 'Password reset successfully' });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }
}

export class DashboardController {
  static async getKPIs(req: AuthenticatedRequest, res: Response) {
    try {
      const vehicles = await prisma.vehicle.findMany({ include: { maintenanceLogs: true } });
      const drivers = await prisma.driver.findMany();
      const trips = await prisma.trip.findMany();
      const expenses = await prisma.expense.findMany();

      const totalVehicles = vehicles.length;
      const availableVehicles = vehicles.filter(v => v.status === VehicleStatus.Available).length;
      const vehiclesOnTrip = vehicles.filter(v => v.status === VehicleStatus.OnTrip).length;
      const vehiclesInShop = vehicles.filter(v => v.status === VehicleStatus.InShop).length;
      const retiredVehicles = vehicles.filter(v => v.status === VehicleStatus.Retired).length;

      const driversAvailable = drivers.filter(d => d.status === DriverStatus.Available).length;
      const driversOnTrip = drivers.filter(d => d.status === DriverStatus.OnTrip).length;

      const pendingTrips = trips.filter(t => t.status === TripStatus.Draft || t.status === TripStatus.Assigned).length;
      const completedTrips = trips.filter(t => t.status === TripStatus.Completed).length;

      // Fleet utilization
      const activeCount = totalVehicles - retiredVehicles;
      const fleetUtilization = activeCount > 0 ? (vehiclesOnTrip / activeCount) * 100 : 0;

      // Finances
      const totalRevenue = trips.reduce((sum, t) => sum + (t.actRevenue || t.estRevenue || 0), 0);
      const totalFuelCost = expenses.filter(e => e.category === ExpenseCategory.Fuel).reduce((sum, e) => sum + e.amount, 0);
      const totalMaintCost = expenses.filter(e => e.category === ExpenseCategory.Maintenance).reduce((sum, e) => sum + e.amount, 0);
      const totalExpense = expenses.reduce((sum, e) => sum + e.amount, 0);
      const netProfit = totalRevenue - totalExpense;

      // Mock Trip trends, fuel distribution, drivers, etc.
      res.json({
        kpis: {
          totalVehicles,
          availableVehicles,
          vehiclesOnTrip,
          vehiclesInShop,
          retiredVehicles,
          driversAvailable,
          driversOnTrip,
          pendingTrips,
          completedTrips,
          fleetUtilization: Math.round(fleetUtilization * 10) / 10,
          totalRevenue: Math.round(totalRevenue),
          totalFuelCost: Math.round(totalFuelCost),
          totalMaintCost: Math.round(totalMaintCost),
          netProfit: Math.round(netProfit),
        },
        recentActivities: await prisma.auditLog.findMany({ take: 10, orderBy: { createdAt: 'desc' } }),
        notifications: await prisma.notification.findMany({ take: 5, where: { read: false }, orderBy: { createdAt: 'desc' } }),
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }
}

export class VehicleController {
  static async getAll(req: AuthenticatedRequest, res: Response) {
    try {
      const { status, region, type, search } = req.query;
      const vehicles = await VehicleRepository.findAll({
        status: status as VehicleStatus,
        region: region as string,
        type: type as string,
        search: search as string,
      });
      res.json(vehicles);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  static async getById(req: AuthenticatedRequest, res: Response) {
    try {
      const vehicle = await VehicleRepository.findById(req.params.id);
      if (!vehicle) return res.status(404).json({ error: 'Vehicle not found' });
      res.json(vehicle);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  static async create(req: AuthenticatedRequest, res: Response) {
    try {
      const vehicle = await VehicleRepository.create(req.body);
      res.status(201).json(vehicle);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  static async update(req: AuthenticatedRequest, res: Response) {
    try {
      const vehicle = await VehicleRepository.update(req.params.id, req.body);
      res.json(vehicle);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  static async delete(req: AuthenticatedRequest, res: Response) {
    try {
      await VehicleRepository.delete(req.params.id);
      res.json({ message: 'Vehicle deleted successfully' });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  static async predictMaintenance(req: AuthenticatedRequest, res: Response) {
    try {
      const vehicle = await VehicleRepository.findById(req.params.id);
      if (!vehicle) return res.status(404).json({ error: 'Vehicle not found' });
      const prediction = AIService.predictMaintenance(vehicle);
      res.json(prediction);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }
}

export class DriverController {
  static async getAll(req: AuthenticatedRequest, res: Response) {
    try {
      const { status, search } = req.query;
      const drivers = await DriverRepository.findAll({
        status: status as DriverStatus,
        search: search as string,
      });
      res.json(drivers);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  static async getById(req: AuthenticatedRequest, res: Response) {
    try {
      const driver = await DriverRepository.findById(req.params.id);
      if (!driver) return res.status(404).json({ error: 'Driver not found' });
      res.json(driver);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  static async create(req: AuthenticatedRequest, res: Response) {
    try {
      const driver = await DriverRepository.create(req.body);
      res.status(201).json(driver);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  static async update(req: AuthenticatedRequest, res: Response) {
    try {
      const driver = await DriverRepository.update(req.params.id, req.body);
      res.json(driver);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  static async delete(req: AuthenticatedRequest, res: Response) {
    try {
      await DriverRepository.delete(req.params.id);
      res.json({ message: 'Driver deleted successfully' });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }
}

export class TripController {
  static async getAll(req: AuthenticatedRequest, res: Response) {
    try {
      const { status, search } = req.query;
      const trips = await TripRepository.findAll({
        status: status as TripStatus,
        search: search as string,
      });
      res.json(trips);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  static async create(req: AuthenticatedRequest, res: Response) {
    try {
      const trip = await TripService.createTrip(req.body);
      res.status(201).json(trip);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  static async dispatch(req: AuthenticatedRequest, res: Response) {
    try {
      const trip = await TripService.dispatchTrip(req.params.id);
      res.json(trip);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  static async complete(req: AuthenticatedRequest, res: Response) {
    try {
      const { actualDistance, actRevenue, fuelUsed } = req.body;
      const trip = await TripService.completeTrip(req.params.id, actualDistance, actRevenue, fuelUsed);
      res.json(trip);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  static async cancel(req: AuthenticatedRequest, res: Response) {
    try {
      const trip = await TripService.cancelTrip(req.params.id);
      res.json(trip);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }
}

export class MaintenanceController {
  static async getAll(req: AuthenticatedRequest, res: Response) {
    try {
      const { status, type } = req.query;
      const logs = await MaintenanceRepository.findAll({
        status: status as MaintenanceStatus,
        type: type as any,
      });
      res.json(logs);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  static async create(req: AuthenticatedRequest, res: Response) {
    try {
      const { vehicleId, type, garage, technician, estCost, notes } = req.body;
      const log = await MaintenanceService.logMaintenance(vehicleId, type, garage, technician, estCost, notes);
      res.status(201).json(log);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  static async complete(req: AuthenticatedRequest, res: Response) {
    try {
      const { actCost, notes } = req.body;
      const log = await MaintenanceService.completeMaintenance(req.params.id, actCost, notes);
      res.json(log);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }
}

export class ExpenseController {
  static async getAll(req: AuthenticatedRequest, res: Response) {
    try {
      const { category, startDate, endDate } = req.query;
      const expenses = await ExpenseRepository.findAll({
        category: category as ExpenseCategory,
        startDate: startDate ? new Date(startDate as string) : undefined,
        endDate: endDate ? new Date(endDate as string) : undefined,
      });
      res.json(expenses);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  static async create(req: AuthenticatedRequest, res: Response) {
    try {
      const payload = { ...req.body, userId: req.user!.id };
      const expense = await ExpenseRepository.create(payload);
      res.status(201).json(expense);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }
}
