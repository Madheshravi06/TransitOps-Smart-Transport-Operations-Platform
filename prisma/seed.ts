import { PrismaClient, Role, VehicleStatus, DriverStatus, TripStatus, MaintenanceType, MaintenanceStatus, ExpenseCategory, DocType, NotificationType } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding TransitOps database...');

  // 1. Clean existing records
  await prisma.auditLog.deleteMany({});
  await prisma.notification.deleteMany({});
  await prisma.vehicleDocument.deleteMany({});
  await prisma.expense.deleteMany({});
  await prisma.fuelLog.deleteMany({});
  await prisma.maintenanceLog.deleteMany({});
  await prisma.trip.deleteMany({});
  await prisma.driver.deleteMany({});
  await prisma.vehicle.deleteMany({});
  await prisma.user.deleteMany({});

  const salt = bcrypt.genSaltSync(10);
  const passwordHash = bcrypt.hashSync('password123', salt);

  // 2. Create Users
  const admin = await prisma.user.create({
    data: {
      email: 'admin@transitops.com',
      name: 'System Admin',
      role: Role.Admin,
      passwordHash,
    },
  });

  const manager = await prisma.user.create({
    data: {
      email: 'manager@transitops.com',
      name: 'Elena Rostova',
      role: Role.FleetManager,
      passwordHash,
    },
  });

  const safety = await prisma.user.create({
    data: {
      email: 'safety@transitops.com',
      name: 'Marcus Vance',
      role: Role.SafetyOfficer,
      passwordHash,
    },
  });

  const finance = await prisma.user.create({
    data: {
      email: 'finance@transitops.com',
      name: 'Sarah Jenkins',
      role: Role.FinancialAnalyst,
      passwordHash,
    },
  });

  const driverUser = await prisma.user.create({
    data: {
      email: 'driver@transitops.com',
      name: 'John Doe',
      role: Role.Driver,
      passwordHash,
    },
  });

  console.log('Users seeded successfully!');

  // 3. Create Vehicles
  const vehiclesData = [
    {
      regNumber: 'TX-8829-K',
      name: 'Heavy Duty Volvo FH16',
      model: 'FH16 750',
      manufacturer: 'Volvo Trucks',
      type: 'Heavy Truck',
      capacity: 25.0,
      odometer: 145200.0,
      fuelType: 'Diesel',
      acquisitionCost: 135000.0,
      purchaseDate: new Date('2023-01-15'),
      insuranceExpiry: new Date('2027-01-15'),
      fitnessExpiry: new Date('2026-12-15'),
      region: 'North East',
      status: VehicleStatus.Available,
    },
    {
      regNumber: 'CA-1029-X',
      name: 'Freightliner Cascadia',
      model: 'Cascadia 126',
      manufacturer: 'Freightliner',
      type: 'Semi Truck',
      capacity: 30.0,
      odometer: 98450.0,
      fuelType: 'Diesel',
      acquisitionCost: 155000.0,
      purchaseDate: new Date('2024-03-10'),
      insuranceExpiry: new Date('2027-03-10'),
      fitnessExpiry: new Date('2027-02-10'),
      region: 'West Coast',
      status: VehicleStatus.OnTrip,
    },
    {
      regNumber: 'NY-4481-B',
      name: 'Ford F-550 Super Duty',
      model: 'F-550',
      manufacturer: 'Ford',
      type: 'Flatbed',
      capacity: 8.5,
      odometer: 64120.0,
      fuelType: 'Petrol',
      acquisitionCost: 75000.0,
      purchaseDate: new Date('2023-06-20'),
      insuranceExpiry: new Date('2026-06-20'),
      fitnessExpiry: new Date('2026-05-20'),
      region: 'East Coast',
      status: VehicleStatus.InShop,
    },
    {
      regNumber: 'TX-9901-L',
      name: 'Scania R500 Streamline',
      model: 'R500',
      manufacturer: 'Scania',
      type: 'Heavy Truck',
      capacity: 28.0,
      odometer: 210000.0,
      fuelType: 'Diesel',
      acquisitionCost: 148000.0,
      purchaseDate: new Date('2022-08-05'),
      insuranceExpiry: new Date('2025-08-05'), // Expired
      fitnessExpiry: new Date('2026-08-05'),
      region: 'South',
      status: VehicleStatus.Available,
    },
    {
      regNumber: 'FL-2201-P',
      name: 'Peterbilt 579',
      model: '579 Ultraloft',
      manufacturer: 'Peterbilt',
      type: 'Semi Truck',
      capacity: 32.0,
      odometer: 312000.0,
      fuelType: 'Diesel',
      acquisitionCost: 165000.0,
      purchaseDate: new Date('2021-02-12'),
      insuranceExpiry: new Date('2025-02-12'), // Expired
      fitnessExpiry: new Date('2025-02-12'), // Expired
      region: 'South East',
      status: VehicleStatus.Retired,
    },
  ];

  const vehicles: any[] = [];
  for (const vData of vehiclesData) {
    const v = await prisma.vehicle.create({ data: vData });
    vehicles.push(v);
  }
  console.log('Vehicles seeded!');

  // 4. Create Drivers
  const driversData = [
    {
      name: 'John Doe',
      photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&h=200&fit=crop',
      licenseNumber: 'DL-9928198',
      licenseCategory: 'Commercial Class A',
      licenseExpiry: new Date('2028-11-20'),
      phone: '+1-555-0192',
      email: 'driver@transitops.com',
      address: '742 Evergreen Terrace, Springfield, OR',
      emergencyContact: 'Jane Doe (+1-555-0193)',
      experienceYrs: 8,
      joiningDate: new Date('2022-04-10'),
      safetyScore: 92.5,
      status: DriverStatus.Available,
    },
    {
      name: 'Carlos Santana',
      photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop',
      licenseNumber: 'DL-2281902',
      licenseCategory: 'Commercial Class A',
      licenseExpiry: new Date('2027-05-14'),
      phone: '+1-555-0245',
      email: 'carlos@transitops.com',
      address: '1092 West Peachtree St, Atlanta, GA',
      emergencyContact: 'Maria Santana (+1-555-0246)',
      experienceYrs: 12,
      joiningDate: new Date('2021-01-15'),
      safetyScore: 98.0,
      status: DriverStatus.OnTrip,
    },
    {
      name: 'Arthur Pendragon',
      photoUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop',
      licenseNumber: 'DL-4482910',
      licenseCategory: 'Commercial Class B',
      licenseExpiry: new Date('2025-05-20'), // Expired License
      phone: '+1-555-8910',
      email: 'arthur@transitops.com',
      address: '221B Baker St, London, KY',
      emergencyContact: 'Guinevere Pendragon (+1-555-8911)',
      experienceYrs: 5,
      joiningDate: new Date('2023-09-01'),
      safetyScore: 84.0,
      status: DriverStatus.Available,
    },
    {
      name: 'Dinesh Kumar',
      photoUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=200&h=200&fit=crop',
      licenseNumber: 'DL-8819201',
      licenseCategory: 'Commercial Heavy Rigid',
      licenseExpiry: new Date('2029-01-10'),
      phone: '+1-555-7728',
      email: 'dinesh@transitops.com',
      address: '55 Park Avenue, Jersey City, NJ',
      emergencyContact: 'Asha Kumar (+1-555-7729)',
      experienceYrs: 15,
      joiningDate: new Date('2019-10-10'),
      safetyScore: 99.5,
      status: DriverStatus.Suspended,
    },
  ];

  const drivers: any[] = [];
  for (const dData of driversData) {
    const d = await prisma.driver.create({ data: dData });
    drivers.push(d);
  }
  console.log('Drivers seeded!');

  // 5. Create Vehicle Documents
  await prisma.vehicleDocument.createMany({
    data: [
      {
        vehicleId: vehicles[0].id,
        docType: DocType.Insurance,
        docUrl: '/uploads/insurance-volvo.pdf',
        docNumber: 'POL-VOLVO-8829',
        issueDate: new Date('2023-01-15'),
        expiryDate: new Date('2027-01-15'),
      },
      {
        vehicleId: vehicles[0].id,
        docType: DocType.RC,
        docUrl: '/uploads/rc-volvo.pdf',
        docNumber: 'RC-VOLVO-8829',
        issueDate: new Date('2023-01-15'),
        expiryDate: new Date('2028-01-15'),
      },
      {
        vehicleId: vehicles[2].id,
        docType: DocType.Pollution,
        docUrl: '/uploads/puc-ford.pdf',
        docNumber: 'PUC-FORD-4481',
        issueDate: new Date('2025-06-20'),
        expiryDate: new Date('2026-06-20'),
      },
    ],
  });

  // 6. Create Trips (Draft, Completed, Dispatched, InProgress)
  const trips = [
    {
      code: 'TRIP-2026-001',
      status: TripStatus.Completed,
      vehicleId: vehicles[0].id,
      driverId: drivers[0].id,
      source: 'Houston Terminal',
      destination: 'Dallas Logistics Hub',
      cargoType: 'Industrial Electronics',
      cargoWeight: 14.5,
      plannedDistance: 380.0,
      actualDistance: 385.2,
      estRevenue: 4500.0,
      actRevenue: 4500.0,
      fuelUsed: 120.5,
      avgMileage: 3.2,
      dispatchDate: new Date('2026-07-01T08:00:00Z'),
      completionDate: new Date('2026-07-01T15:30:00Z'),
      notes: 'Delivered ahead of schedule. Road clear.',
    },
    {
      code: 'TRIP-2026-002',
      status: TripStatus.Dispatched,
      vehicleId: vehicles[1].id,
      driverId: drivers[1].id,
      source: 'Los Angeles Port',
      destination: 'Seattle Depot',
      cargoType: 'Automotive Parts',
      cargoWeight: 22.0,
      plannedDistance: 1130.0,
      estRevenue: 12800.0,
      notes: 'High value cargo. Requires direct route.',
      dispatchDate: new Date('2026-07-11T06:00:00Z'),
    },
    {
      code: 'TRIP-2026-003',
      status: TripStatus.Draft,
      vehicleId: vehicles[3].id,
      driverId: drivers[0].id,
      source: 'Miami Port',
      destination: 'Orlando Cold Storage',
      cargoType: 'Perishable Produce',
      cargoWeight: 18.0,
      plannedDistance: 235.0,
      estRevenue: 2800.0,
      notes: 'Temperature-controlled cargo. Keep tracking.',
    },
  ];

  const dbTrips: any[] = [];
  for (const tData of trips) {
    const t = await prisma.trip.create({ data: tData });
    dbTrips.push(t);
  }
  console.log('Trips seeded!');

  // 7. Create Maintenance Logs
  await prisma.maintenanceLog.createMany({
    data: [
      {
        vehicleId: vehicles[0].id,
        type: MaintenanceType.OilChange,
        maintenanceDate: new Date('2026-06-15'),
        garage: 'Volvo Direct Service Center',
        technician: 'Dan Miller',
        estCost: 450.0,
        actCost: 450.0,
        status: MaintenanceStatus.Completed,
        notes: 'Routine 150k km oil change. Full diagnostic run.',
      },
      {
        vehicleId: vehicles[2].id,
        type: MaintenanceType.EngineRepair,
        maintenanceDate: new Date('2026-07-10'),
        garage: 'Apex Heavy Fleet Repairs',
        technician: 'Carl Jenkins',
        estCost: 3500.0,
        status: MaintenanceStatus.InProgress,
        notes: 'Engine check light triggered. Misfire in Cylinder 4.',
      },
    ],
  });

  // 8. Create Fuel Logs
  await prisma.fuelLog.createMany({
    data: [
      {
        date: new Date('2026-07-01T09:30:00Z'),
        vehicleId: vehicles[0].id,
        driverId: drivers[0].id,
        tripId: dbTrips[0].id,
        fuelStation: 'Chevron Express #8928',
        liters: 120.0,
        pricePerLiter: 1.25,
        cost: 150.0,
        odometerReading: 145120.0,
      },
      {
        date: new Date('2026-07-11T12:00:00Z'),
        vehicleId: vehicles[1].id,
        driverId: drivers[1].id,
        tripId: dbTrips[1].id,
        fuelStation: 'Love\'s Travel Stop #1102',
        liters: 250.0,
        pricePerLiter: 1.30,
        cost: 325.0,
        odometerReading: 98600.0,
      },
    ],
  });

  // 9. Create Expenses
  await prisma.expense.createMany({
    data: [
      {
        amount: 150.0,
        category: ExpenseCategory.Fuel,
        date: new Date('2026-07-01'),
        vehicleId: vehicles[0].id,
        driverId: drivers[0].id,
        tripId: dbTrips[0].id,
        userId: manager.id,
        description: 'Chevron fuel fill-up',
      },
      {
        amount: 450.0,
        category: ExpenseCategory.Maintenance,
        date: new Date('2026-06-15'),
        vehicleId: vehicles[0].id,
        userId: manager.id,
        description: 'Volvo scheduled oil maintenance service',
      },
      {
        amount: 75.0,
        category: ExpenseCategory.Toll,
        date: new Date('2026-07-01'),
        vehicleId: vehicles[0].id,
        driverId: drivers[0].id,
        tripId: dbTrips[0].id,
        userId: manager.id,
        description: 'I-45 Express Lane Toll Charges',
      },
    ],
  });

  // 10. Create Notifications
  await prisma.notification.createMany({
    data: [
      {
        type: NotificationType.InsuranceExpiry,
        message: 'Vehicle TX-9901-L (Scania R500) Insurance is due to expire soon.',
        read: false,
      },
      {
        type: NotificationType.LicenseExpiry,
        message: 'Driver Arthur Pendragon license (DL-4482910) is expiring.',
        read: false,
      },
      {
        type: NotificationType.TripAssigned,
        message: 'New Trip TRIP-2026-002 has been successfully dispatched to Carlos Santana.',
        read: true,
      },
    ],
  });

  // 11. Create Audit Logs
  await prisma.auditLog.createMany({
    data: [
      {
        userId: admin.id,
        action: 'USER_LOGIN',
        details: 'Admin user logged in from dashboard IP: 192.168.1.1',
      },
      {
        userId: manager.id,
        action: 'TRIP_DISPATCH',
        details: 'Trip TRIP-2026-002 dispatched using vehicle CA-1029-X and driver Carlos Santana',
      },
    ],
  });

  console.log('Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
