import prisma from '../config/db.js';
import { Prisma, Role, VehicleStatus, DriverStatus, TripStatus, MaintenanceType, MaintenanceStatus, ExpenseCategory, DocType } from '@prisma/client';

export class UserRepository {
  static async findByEmail(email: string) {
    return prisma.user.findUnique({ where: { email } });
  }

  static async findById(id: string) {
    return prisma.user.findUnique({ where: { id } });
  }

  static async create(data: Prisma.UserCreateInput) {
    return prisma.user.create({ data });
  }

  static async update(id: string, data: Prisma.UserUpdateInput) {
    return prisma.user.update({ where: { id }, data });
  }
}

export class VehicleRepository {
  static async findAll(filters: { status?: VehicleStatus; region?: string; type?: string; search?: string }) {
    const where: any = {};
    if (filters.status) where.status = filters.status;
    if (filters.region) where.region = { contains: filters.region, mode: 'insensitive' };
    if (filters.type) where.type = { contains: filters.type, mode: 'insensitive' };
    if (filters.search) {
      where.OR = [
        { regNumber: { contains: filters.search, mode: 'insensitive' } },
        { name: { contains: filters.search, mode: 'insensitive' } },
      ];
    }
    return prisma.vehicle.findMany({
      where,
      include: { documents: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  static async findById(id: string) {
    return prisma.vehicle.findUnique({
      where: { id },
      include: { trips: true, maintenanceLogs: true, fuelLogs: true, documents: true },
    });
  }

  static async create(data: Prisma.VehicleCreateInput) {
    return prisma.vehicle.create({ data });
  }

  static async update(id: string, data: Prisma.VehicleUpdateInput) {
    return prisma.vehicle.update({ where: { id }, data });
  }

  static async delete(id: string) {
    return prisma.vehicle.delete({ where: { id } });
  }
}

export class DriverRepository {
  static async findAll(filters: { status?: DriverStatus; search?: string }) {
    const where: any = {};
    if (filters.status) where.status = filters.status;
    if (filters.search) {
      where.OR = [
        { name: { contains: filters.search, mode: 'insensitive' } },
        { licenseNumber: { contains: filters.search, mode: 'insensitive' } },
      ];
    }
    return prisma.driver.findMany({ where, orderBy: { createdAt: 'desc' } });
  }

  static async findById(id: string) {
    return prisma.driver.findUnique({
      where: { id },
      include: { trips: true, fuelLogs: true, expenses: true },
    });
  }

  static async create(data: Prisma.DriverCreateInput) {
    return prisma.driver.create({ data });
  }

  static async update(id: string, data: Prisma.DriverUpdateInput) {
    return prisma.driver.update({ where: { id }, data });
  }

  static async delete(id: string) {
    return prisma.driver.delete({ where: { id } });
  }
}

export class TripRepository {
  static async findAll(filters: { status?: TripStatus; search?: string }) {
    const where: any = {};
    if (filters.status) where.status = filters.status;
    if (filters.search) {
      where.OR = [
        { code: { contains: filters.search, mode: 'insensitive' } },
        { source: { contains: filters.search, mode: 'insensitive' } },
        { destination: { contains: filters.search, mode: 'insensitive' } },
      ];
    }
    return prisma.trip.findMany({
      where,
      include: { vehicle: true, driver: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  static async findById(id: string) {
    return prisma.trip.findUnique({
      where: { id },
      include: { vehicle: true, driver: true, fuelLogs: true, expenses: true },
    });
  }

  static async create(data: Prisma.TripUncheckedCreateInput) {
    return prisma.trip.create({ data });
  }

  static async update(id: string, data: Prisma.TripUncheckedUpdateInput) {
    return prisma.trip.update({ where: { id }, data });
  }

  static async delete(id: string) {
    return prisma.trip.delete({ where: { id } });
  }
}

export class MaintenanceRepository {
  static async findAll(filters: { status?: MaintenanceStatus; type?: MaintenanceType }) {
    const where: any = {};
    if (filters.status) where.status = filters.status;
    if (filters.type) where.type = filters.type;
    return prisma.maintenanceLog.findMany({
      where,
      include: { vehicle: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  static async create(data: Prisma.MaintenanceLogUncheckedCreateInput) {
    return prisma.maintenanceLog.create({ data });
  }

  static async update(id: string, data: Prisma.MaintenanceLogUncheckedUpdateInput) {
    return prisma.maintenanceLog.update({ where: { id }, data });
  }
}

export class ExpenseRepository {
  static async findAll(filters: { category?: ExpenseCategory; startDate?: Date; endDate?: Date }) {
    const where: any = {};
    if (filters.category) where.category = filters.category;
    if (filters.startDate || filters.endDate) {
      where.date = {};
      if (filters.startDate) where.date.gte = filters.startDate;
      if (filters.endDate) where.date.lte = filters.endDate;
    }
    return prisma.expense.findMany({
      where,
      include: { vehicle: true, driver: true, trip: true, user: true },
      orderBy: { date: 'desc' },
    });
  }

  static async create(data: Prisma.ExpenseUncheckedCreateInput) {
    return prisma.expense.create({ data });
  }
}

export class FuelLogRepository {
  static async findAll() {
    return prisma.fuelLog.findMany({
      include: { vehicle: true, driver: true, trip: true },
      orderBy: { date: 'desc' },
    });
  }

  static async create(data: Prisma.FuelLogUncheckedCreateInput) {
    return prisma.fuelLog.create({ data });
  }
}
