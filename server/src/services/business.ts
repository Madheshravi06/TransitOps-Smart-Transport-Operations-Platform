import { VehicleRepository, DriverRepository, TripRepository, MaintenanceRepository, ExpenseRepository } from '../repositories/index.js';
import { VehicleStatus, DriverStatus, TripStatus, MaintenanceStatus, ExpenseCategory } from '@prisma/client';
import prisma from '../config/db.js';

export class TripService {
  static async createTrip(data: any) {
    // Basic verification of existence
    const vehicle = await VehicleRepository.findById(data.vehicleId);
    if (!vehicle) throw new Error('Vehicle not found');
    if (vehicle.status === VehicleStatus.Retired) throw new Error('Cannot assign a retired vehicle');
    if (vehicle.status === VehicleStatus.InShop) throw new Error('Cannot assign a vehicle in maintenance');

    const driver = await DriverRepository.findById(data.driverId);
    if (!driver) throw new Error('Driver not found');
    if (driver.status === DriverStatus.Suspended) throw new Error('Cannot assign a suspended driver');
    if (new Date(driver.licenseExpiry) < new Date()) throw new Error('Cannot assign a driver with an expired license');

    if (data.cargoWeight > vehicle.capacity) {
      throw new Error(`Cargo weight (${data.cargoWeight} tons) exceeds vehicle capacity (${vehicle.capacity} tons)`);
    }

    return TripRepository.create({
      ...data,
      status: TripStatus.Draft,
    });
  }

  static async dispatchTrip(tripId: string) {
    const trip = await TripRepository.findById(tripId);
    if (!trip) throw new Error('Trip not found');
    if (trip.status !== TripStatus.Draft && trip.status !== TripStatus.Assigned) {
      throw new Error('Trip can only be dispatched from Draft or Assigned status');
    }

    // Double check status of vehicle and driver
    const vehicle = await VehicleRepository.findById(trip.vehicleId);
    if (!vehicle || vehicle.status !== VehicleStatus.Available) {
      throw new Error('Vehicle is not available for dispatch');
    }

    const driver = await DriverRepository.findById(trip.driverId);
    if (!driver || driver.status !== DriverStatus.Available) {
      throw new Error('Driver is not available for dispatch');
    }

    // Use transaction or single updates
    return prisma.$transaction(async (tx) => {
      const updatedTrip = await tx.trip.update({
        where: { id: tripId },
        data: {
          status: TripStatus.Dispatched,
          dispatchDate: new Date(),
        },
      });

      await tx.vehicle.update({
        where: { id: trip.vehicleId },
        data: { status: VehicleStatus.OnTrip },
      });

      await tx.driver.update({
        where: { id: trip.driverId },
        data: { status: DriverStatus.OnTrip },
      });

      return updatedTrip;
    });
  }

  static async completeTrip(tripId: string, actualDistance: number, actRevenue: number, fuelUsed: number) {
    const trip = await TripRepository.findById(tripId);
    if (!trip) throw new Error('Trip not found');
    if (trip.status !== TripStatus.Dispatched && trip.status !== TripStatus.InProgress) {
      throw new Error('Trip must be Dispatched or InProgress to complete');
    }

    const avgMileage = fuelUsed > 0 ? actualDistance / fuelUsed : 0;

    return prisma.$transaction(async (tx) => {
      const updatedTrip = await tx.trip.update({
        where: { id: tripId },
        data: {
          status: TripStatus.Completed,
          actualDistance,
          actRevenue,
          fuelUsed,
          avgMileage,
          completionDate: new Date(),
        },
      });

      // Update vehicle odometer and set status back to Available
      await tx.vehicle.update({
        where: { id: trip.vehicleId },
        data: {
          status: VehicleStatus.Available,
          odometer: { increment: actualDistance },
        },
      });

      // Set driver back to Available
      await tx.driver.update({
        where: { id: trip.driverId },
        data: { status: DriverStatus.Available },
      });

      // Automatically generate a Fuel Expense for reporting
      if (fuelUsed > 0) {
        const estimatedFuelCost = fuelUsed * 1.30; // avg cost/liter
        await tx.expense.create({
          data: {
            amount: estimatedFuelCost,
            category: ExpenseCategory.Fuel,
            date: new Date(),
            vehicleId: trip.vehicleId,
            driverId: trip.driverId,
            tripId: tripId,
            userId: trip.expenses[0]?.userId || (await tx.user.findFirst({ select: { id: true } }))?.id || '',
            description: `Auto-generated fuel expense for Trip ${trip.code}`,
          },
        });
      }

      return updatedTrip;
    });
  }

  static async cancelTrip(tripId: string) {
    const trip = await TripRepository.findById(tripId);
    if (!trip) throw new Error('Trip not found');

    return prisma.$transaction(async (tx) => {
      const updatedTrip = await tx.trip.update({
        where: { id: tripId },
        data: { status: TripStatus.Cancelled },
      });

      // Only restore statuses if trip was already active (dispatched / in progress)
      if (trip.status === TripStatus.Dispatched || trip.status === TripStatus.InProgress) {
        await tx.vehicle.update({
          where: { id: trip.vehicleId },
          data: { status: VehicleStatus.Available },
        });

        await tx.driver.update({
          where: { id: trip.driverId },
          data: { status: DriverStatus.Available },
        });
      }

      return updatedTrip;
    });
  }
}

export class MaintenanceService {
  static async logMaintenance(vehicleId: string, type: MaintenanceType, garage: string, technician: string, estCost: number, notes?: string) {
    return prisma.$transaction(async (tx) => {
      const log = await tx.maintenanceLog.create({
        data: {
          vehicleId,
          type,
          maintenanceDate: new Date(),
          garage,
          technician,
          estCost,
          notes,
          status: MaintenanceStatus.Open,
        },
      });

      await tx.vehicle.update({
        where: { id: vehicleId },
        data: { status: VehicleStatus.InShop },
      });

      return log;
    });
  }

  static async completeMaintenance(logId: string, actCost: number, notes?: string) {
    const log = await prisma.maintenanceLog.findUnique({ where: { id: logId } });
    if (!log) throw new Error('Maintenance log not found');

    return prisma.$transaction(async (tx) => {
      const updatedLog = await tx.maintenanceLog.update({
        where: { id: logId },
        data: {
          status: MaintenanceStatus.Completed,
          actCost,
          notes: notes || log.notes,
        },
      });

      // Restore vehicle to Available (unless already retired)
      const vehicle = await tx.vehicle.findUnique({ where: { id: log.vehicleId } });
      if (vehicle && vehicle.status !== VehicleStatus.Retired) {
        await tx.vehicle.update({
          where: { id: log.vehicleId },
          data: { status: VehicleStatus.Available },
        });
      }

      // Add expense record
      await tx.expense.create({
        data: {
          amount: actCost,
          category: ExpenseCategory.Maintenance,
          date: new Date(),
          vehicleId: log.vehicleId,
          userId: (await tx.user.findFirst({ select: { id: true } }))?.id || '',
          description: `Maintenance complete expense for log: ${log.type}`,
        },
      });

      return updatedLog;
    });
  }
}

export class AIService {
  static predictMaintenance(vehicle: any) {
    // Predict next service using mileage, history logs & time
    const baseOdoInterval = 10000; // standard 10k service
    const currentOdo = vehicle.odometer;
    const pastLogsCount = vehicle.maintenanceLogs?.length || 0;
    
    // Simple mock calculation:
    const remainingKms = baseOdoInterval - (currentOdo % baseOdoInterval);
    const healthScore = Math.max(20, 100 - (currentOdo / 5000) - (pastLogsCount * 2));
    const urgency = remainingKms < 1500 ? 'High' : (remainingKms < 4000 ? 'Medium' : 'Low');

    return {
      healthScore: Math.round(healthScore * 10) / 10,
      kmsToNextService: Math.round(remainingKms),
      predictedDate: new Date(Date.now() + (remainingKms / 400) * 24 * 60 * 60 * 1000), // assuming avg 400km/day
      urgency,
      recommendation: urgency === 'High' 
        ? 'Schedule brake and engine diagnostic service immediately.' 
        : 'Regular operations. Scheduled inspection at next interval.',
    };
  }

  static forecastFuelUsage(recentTrips: any[]) {
    // Calculate mock forecast from historical fuel efficiency and averages
    if (recentTrips.length === 0) {
      return { forecastedLiters: 1200, confidenceScore: 70, averageMileage: 3.5 };
    }

    const totalDistance = recentTrips.reduce((acc, t) => acc + (t.actualDistance || 0), 0);
    const totalFuel = recentTrips.reduce((acc, t) => acc + (t.fuelUsed || 0), 0);
    const avgMileage = totalFuel > 0 ? totalDistance / totalFuel : 3.5;

    // Project next month based on active demand (e.g. increase by 10% for seasonal adjustments)
    const nextMonthKms = totalDistance * 1.1;
    const forecastedLiters = avgMileage > 0 ? nextMonthKms / avgMileage : 1500;

    return {
      forecastedLiters: Math.round(forecastedLiters),
      confidenceScore: recentTrips.length > 5 ? 92 : 78,
      averageMileage: Math.round(avgMileage * 100) / 100,
    };
  }

  static getOptimizationRecommendations(vehicles: any[], drivers: any[]) {
    const recommendations = [];

    // Rule 1: High driver safety score, underutilized vehicle
    const topDrivers = drivers.filter(d => d.safetyScore > 95 && d.status === DriverStatus.Available);
    if (topDrivers.length > 0) {
      recommendations.push({
        type: 'Driver Assignment',
        impact: 'High',
        message: `Top driver ${topDrivers[0].name} (Score: ${topDrivers[0].safetyScore}) is currently available. Assign them to upcoming premium routes.`,
      });
    }

    // Rule 2: Vehicle insurance or fitness expiring within 30 days
    const thirtyDays = 30 * 24 * 60 * 60 * 1000;
    const upcomingExp = vehicles.filter(v => {
      const insDiff = new Date(v.insuranceExpiry).getTime() - Date.now();
      return insDiff > 0 && insDiff < thirtyDays;
    });

    if (upcomingExp.length > 0) {
      recommendations.push({
        type: 'Compliance alert',
        impact: 'Medium',
        message: `Vehicle ${upcomingExp[0].regNumber} has insurance expiring within 30 days. Renew to prevent regulatory fines.`,
      });
    }

    // Default optimization suggestions
    recommendations.push({
      type: 'Fuel Efficiency',
      impact: 'Medium',
      message: 'Consolidate cargo routes heading North East to improve fleet utilization by 8%.',
    });

    return recommendations;
  }
}
