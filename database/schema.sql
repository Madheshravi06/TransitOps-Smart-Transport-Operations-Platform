-- TransitOps Smart Transport Operations Platform
-- Full PostgreSQL SQL Schema DDL

-- Enums (for raw postgres execution compatibility)
CREATE TYPE "Role" AS ENUM ('Admin', 'FleetManager', 'Driver', 'SafetyOfficer', 'FinancialAnalyst');
CREATE TYPE "VehicleStatus" AS ENUM ('Available', 'OnTrip', 'InShop', 'Retired');
CREATE TYPE "DriverStatus" AS ENUM ('Available', 'OnTrip', 'Suspended');
CREATE TYPE "TripStatus" AS ENUM ('Draft', 'Assigned', 'Dispatched', 'InProgress', 'Completed', 'Cancelled');
CREATE TYPE "MaintenanceType" AS ENUM ('OilChange', 'TyreReplacement', 'EngineRepair', 'BrakeService', 'Battery', 'GeneralService');
CREATE TYPE "MaintenanceStatus" AS ENUM ('Open', 'InProgress', 'Completed');
CREATE TYPE "ExpenseCategory" AS ENUM ('Fuel', 'Maintenance', 'Parking', 'Toll', 'Fine', 'Insurance', 'Other');
CREATE TYPE "DocType" AS ENUM ('Insurance', 'RC', 'Fitness', 'Permit', 'Pollution');
CREATE TYPE "NotificationType" AS ENUM ('LicenseExpiry', 'InsuranceExpiry', 'TripAssigned', 'MaintenanceDue', 'TripCompleted', 'System');

-- Tables
CREATE TABLE users (
    id VARCHAR(255) PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    "passwordHash" VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    role "Role" DEFAULT 'FleetManager'::"Role" NOT NULL,
    "refreshToken" VARCHAR(255),
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE vehicles (
    id VARCHAR(255) PRIMARY KEY,
    "regNumber" VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    model VARCHAR(255) NOT NULL,
    manufacturer VARCHAR(255) NOT NULL,
    type VARCHAR(255) NOT NULL,
    capacity DOUBLE PRECISION NOT NULL,
    odometer DOUBLE PRECISION NOT NULL,
    "fuelType" VARCHAR(255) NOT NULL,
    "acquisitionCost" DOUBLE PRECISION NOT NULL,
    "purchaseDate" TIMESTAMP WITH TIME ZONE NOT NULL,
    "insuranceExpiry" TIMESTAMP WITH TIME ZONE NOT NULL,
    "fitnessExpiry" TIMESTAMP WITH TIME ZONE NOT NULL,
    region VARCHAR(255) NOT NULL,
    status "VehicleStatus" DEFAULT 'Available'::"VehicleStatus" NOT NULL,
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE drivers (
    id VARCHAR(255) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    "photoUrl" VARCHAR(255),
    "licenseNumber" VARCHAR(255) UNIQUE NOT NULL,
    "licenseCategory" VARCHAR(255) NOT NULL,
    "licenseExpiry" TIMESTAMP WITH TIME ZONE NOT NULL,
    phone VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    address TEXT NOT NULL,
    "emergencyContact" VARCHAR(255) NOT NULL,
    "experienceYrs" INTEGER NOT NULL,
    "joiningDate" TIMESTAMP WITH TIME ZONE NOT NULL,
    "safetyScore" DOUBLE PRECISION DEFAULT 100.0 NOT NULL,
    status "DriverStatus" DEFAULT 'Available'::"DriverStatus" NOT NULL,
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE trips (
    id VARCHAR(255) PRIMARY KEY,
    code VARCHAR(255) UNIQUE NOT NULL,
    status "TripStatus" DEFAULT 'Draft'::"TripStatus" NOT NULL,
    "vehicleId" VARCHAR(255) NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
    "driverId" VARCHAR(255) NOT NULL REFERENCES drivers(id) ON DELETE CASCADE,
    source VARCHAR(255) NOT NULL,
    destination VARCHAR(255) NOT NULL,
    "cargoType" VARCHAR(255) NOT NULL,
    "cargoWeight" DOUBLE PRECISION NOT NULL,
    "plannedDistance" DOUBLE PRECISION NOT NULL,
    "actualDistance" DOUBLE PRECISION,
    "estRevenue" DOUBLE PRECISION NOT NULL,
    "actRevenue" DOUBLE PRECISION,
    "fuelUsed" DOUBLE PRECISION,
    "avgMileage" DOUBLE PRECISION,
    notes TEXT,
    "dispatchDate" TIMESTAMP WITH TIME ZONE,
    "completionDate" TIMESTAMP WITH TIME ZONE,
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE maintenance_logs (
    id VARCHAR(255) PRIMARY KEY,
    "vehicleId" VARCHAR(255) NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
    type "MaintenanceType" NOT NULL,
    "maintenanceDate" TIMESTAMP WITH TIME ZONE NOT NULL,
    garage VARCHAR(255) NOT NULL,
    technician VARCHAR(255) NOT NULL,
    "estCost" DOUBLE PRECISION NOT NULL,
    "actCost" DOUBLE PRECISION,
    status "MaintenanceStatus" DEFAULT 'Open'::"MaintenanceStatus" NOT NULL,
    notes TEXT,
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE fuel_logs (
    id VARCHAR(255) PRIMARY KEY,
    date TIMESTAMP WITH TIME ZONE NOT NULL,
    "vehicleId" VARCHAR(255) NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
    "driverId" VARCHAR(255) NOT NULL REFERENCES drivers(id) ON DELETE CASCADE,
    "tripId" VARCHAR(255) REFERENCES trips(id) ON DELETE SET NULL,
    "fuelStation" VARCHAR(255) NOT NULL,
    liters DOUBLE PRECISION NOT NULL,
    "pricePerLiter" DOUBLE PRECISION NOT NULL,
    cost DOUBLE PRECISION NOT NULL,
    "odometerReading" DOUBLE PRECISION NOT NULL,
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE expenses (
    id VARCHAR(255) PRIMARY KEY,
    amount DOUBLE PRECISION NOT NULL,
    category "ExpenseCategory" NOT NULL,
    date TIMESTAMP WITH TIME ZONE NOT NULL,
    "vehicleId" VARCHAR(255) REFERENCES vehicles(id) ON DELETE SET NULL,
    "driverId" VARCHAR(255) REFERENCES drivers(id) ON DELETE SET NULL,
    "tripId" VARCHAR(255) REFERENCES trips(id) ON DELETE SET NULL,
    "userId" VARCHAR(255) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    description TEXT,
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE vehicle_documents (
    id VARCHAR(255) PRIMARY KEY,
    "vehicleId" VARCHAR(255) NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
    "docType" "DocType" NOT NULL,
    "docUrl" VARCHAR(255) NOT NULL,
    "docNumber" VARCHAR(255) NOT NULL,
    "issueDate" TIMESTAMP WITH TIME ZONE NOT NULL,
    "expiryDate" TIMESTAMP WITH TIME ZONE NOT NULL,
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE notifications (
    id VARCHAR(255) PRIMARY KEY,
    type "NotificationType" NOT NULL,
    message TEXT NOT NULL,
    read BOOLEAN DEFAULT FALSE NOT NULL,
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE audit_logs (
    id VARCHAR(255) PRIMARY KEY,
    "userId" VARCHAR(255) REFERENCES users(id) ON DELETE SET NULL,
    action VARCHAR(255) NOT NULL,
    details TEXT,
    "ipAddress" VARCHAR(255),
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- Indexes
CREATE INDEX idx_vehicles_status ON vehicles(status);
CREATE INDEX idx_vehicles_region ON vehicles(region);
CREATE INDEX idx_drivers_status ON drivers(status);
CREATE INDEX idx_trips_status ON trips(status);
CREATE INDEX idx_maintenance_status ON maintenance_logs(status);
CREATE INDEX idx_expenses_category ON expenses(category);
CREATE INDEX idx_notifications_read ON notifications(read);

-- Views
-- 1. Fleet Utilization View
CREATE OR REPLACE VIEW vw_fleet_utilization AS
SELECT 
    COUNT(CASE WHEN status = 'OnTrip' THEN 1 END)::FLOAT / NULLIF(COUNT(CASE WHEN status != 'Retired' THEN 1 END), 0) * 100 AS utilization_rate,
    COUNT(CASE WHEN status = 'Available' THEN 1 END) AS available_count,
    COUNT(CASE WHEN status = 'OnTrip' THEN 1 END) AS ontrip_count,
    COUNT(CASE WHEN status = 'InShop' THEN 1 END) AS inshop_count,
    COUNT(CASE WHEN status = 'Retired' THEN 1 END) AS retired_count
FROM vehicles;

-- 2. Vehicle ROI View
CREATE OR REPLACE VIEW vw_vehicle_roi AS
SELECT 
    v.id AS vehicle_id,
    v.name AS vehicle_name,
    v."regNumber",
    COALESCE(SUM(t."actRevenue"), 0) AS total_revenue,
    COALESCE((SELECT SUM(amount) FROM expenses e WHERE e."vehicleId" = v.id), 0) AS total_expenses,
    COALESCE(SUM(t."actRevenue"), 0) - COALESCE((SELECT SUM(amount) FROM expenses e WHERE e."vehicleId" = v.id), 0) AS net_profit
FROM vehicles v
LEFT JOIN trips t ON t."vehicleId" = v.id
GROUP BY v.id, v.name, v."regNumber";

-- 3. Driver Safety & Mileage Summary
CREATE OR REPLACE VIEW vw_driver_safety_summary AS
SELECT 
    d.id AS driver_id,
    d.name AS driver_name,
    d."safetyScore",
    COUNT(t.id) AS total_trips,
    COALESCE(SUM(t."actualDistance"), 0) AS total_kms
FROM drivers d
LEFT JOIN trips t ON t."driverId" = d.id AND t.status = 'Completed'
GROUP BY d.id, d.name, d."safetyScore";


-- Stored Procedures (Functions in PL/pgSQL)
-- 1. Dispatch Trip Procedure
CREATE OR REPLACE FUNCTION sp_dispatch_trip(p_trip_id VARCHAR(255))
RETURNS BOOLEAN AS $$
DECLARE
    v_vehicle_id VARCHAR(255);
    v_driver_id VARCHAR(255);
    v_cargo_weight DOUBLE PRECISION;
    v_capacity DOUBLE PRECISION;
    v_v_status "VehicleStatus";
    v_d_status "DriverStatus";
BEGIN
    -- Get trip details
    SELECT "vehicleId", "driverId", "cargoWeight" INTO v_vehicle_id, v_driver_id, v_cargo_weight
    FROM trips WHERE id = p_trip_id AND status = 'Assigned';
    
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Trip not found or not in Assigned state';
    END IF;

    -- Validate vehicle status & capacity
    SELECT status, capacity INTO v_v_status, v_capacity FROM vehicles WHERE id = v_vehicle_id;
    IF v_v_status != 'Available' THEN
        RAISE EXCEPTION 'Vehicle is not available for dispatch. Current Status: %', v_v_status;
    END IF;
    IF v_cargo_weight > v_capacity THEN
        RAISE EXCEPTION 'Cargo weight (%) exceeds vehicle capacity (%)', v_cargo_weight, v_capacity;
    END IF;

    -- Validate driver
    SELECT status INTO v_d_status FROM drivers WHERE id = v_driver_id;
    IF v_d_status != 'Available' THEN
        RAISE EXCEPTION 'Driver is not available. Current Status: %', v_d_status;
    END IF;

    -- Transaction updates
    UPDATE trips 
    SET status = 'Dispatched', "dispatchDate" = CURRENT_TIMESTAMP, "updatedAt" = CURRENT_TIMESTAMP
    WHERE id = p_trip_id;

    UPDATE vehicles SET status = 'OnTrip', "updatedAt" = CURRENT_TIMESTAMP WHERE id = v_vehicle_id;
    UPDATE drivers SET status = 'OnTrip', "updatedAt" = CURRENT_TIMESTAMP WHERE id = v_driver_id;

    RETURN TRUE;
END;
$$ LANGUAGE plpgsql;


-- 2. Complete Trip Procedure
CREATE OR REPLACE FUNCTION sp_complete_trip(
    p_trip_id VARCHAR(255), 
    p_actual_dist DOUBLE PRECISION, 
    p_act_rev DOUBLE PRECISION,
    p_fuel_used DOUBLE PRECISION
)
RETURNS BOOLEAN AS $$
DECLARE
    v_vehicle_id VARCHAR(255);
    v_driver_id VARCHAR(255);
BEGIN
    SELECT "vehicleId", "driverId" INTO v_vehicle_id, v_driver_id
    FROM trips WHERE id = p_trip_id AND status = 'InProgress';

    IF NOT FOUND THEN
        -- Fallback to Dispatched status if directly completing
        SELECT "vehicleId", "driverId" INTO v_vehicle_id, v_driver_id
        FROM trips WHERE id = p_trip_id AND status = 'Dispatched';
        
        IF NOT FOUND THEN
            RAISE EXCEPTION 'Trip must be in Dispatched or InProgress state to complete';
        END IF;
    END IF;

    -- Complete trip
    UPDATE trips 
    SET status = 'Completed', 
        "actualDistance" = p_actual_dist, 
        "actRevenue" = p_act_rev,
        "fuelUsed" = p_fuel_used,
        "avgMileage" = CASE WHEN p_fuel_used > 0 THEN p_actual_dist / p_fuel_used ELSE 0 END,
        "completionDate" = CURRENT_TIMESTAMP,
        "updatedAt" = CURRENT_TIMESTAMP
    WHERE id = p_trip_id;

    -- Reset statuses
    UPDATE vehicles 
    SET status = 'Available', odometer = odometer + p_actual_dist, "updatedAt" = CURRENT_TIMESTAMP 
    WHERE id = v_vehicle_id;
    
    UPDATE drivers SET status = 'Available', "updatedAt" = CURRENT_TIMESTAMP WHERE id = v_driver_id;

    RETURN TRUE;
END;
$$ LANGUAGE plpgsql;


-- 3. Log Maintenance Log Procedure
CREATE OR REPLACE FUNCTION sp_log_maintenance(
    p_vehicle_id VARCHAR(255),
    p_type "MaintenanceType",
    p_garage VARCHAR(255),
    p_technician VARCHAR(255),
    p_est_cost DOUBLE PRECISION
)
RETURNS VARCHAR(255) AS $$
DECLARE
    v_log_id VARCHAR(255);
BEGIN
    v_log_id := gen_random_uuid()::VARCHAR(255);
    
    INSERT INTO maintenance_logs (id, "vehicleId", type, "maintenanceDate", garage, technician, "estCost", status, "createdAt", "updatedAt")
    VALUES (v_log_id, p_vehicle_id, p_type, CURRENT_TIMESTAMP, p_garage, p_technician, p_est_cost, 'Open', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

    UPDATE vehicles SET status = 'InShop', "updatedAt" = CURRENT_TIMESTAMP WHERE id = p_vehicle_id;

    RETURN v_log_id;
END;
$$ LANGUAGE plpgsql;


-- Triggers for Audit Logging
CREATE OR REPLACE FUNCTION fn_audit_trigger()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        INSERT INTO audit_logs (id, "userId", action, details, "createdAt")
        VALUES (gen_random_uuid()::VARCHAR(255), NULL, TG_TABLE_NAME || '_INSERT', 'Row added with ID: ' || NEW.id, CURRENT_TIMESTAMP);
        RETURN NEW;
    ELSIF TG_OP = 'UPDATE' THEN
        INSERT INTO audit_logs (id, "userId", action, details, "createdAt")
        VALUES (gen_random_uuid()::VARCHAR(255), NULL, TG_TABLE_NAME || '_UPDATE', 'Row updated for ID: ' || OLD.id, CURRENT_TIMESTAMP);
        RETURN NEW;
    ELSIF TG_OP = 'DELETE' THEN
        INSERT INTO audit_logs (id, "userId", action, details, "createdAt")
        VALUES (gen_random_uuid()::VARCHAR(255), NULL, TG_TABLE_NAME || '_DELETE', 'Row deleted with ID: ' || OLD.id, CURRENT_TIMESTAMP);
        RETURN OLD;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_audit_trips
AFTER INSERT OR UPDATE OR DELETE ON trips
FOR EACH ROW EXECUTE FUNCTION fn_audit_trigger();

CREATE TRIGGER trg_audit_vehicles
AFTER UPDATE ON vehicles
FOR EACH ROW EXECUTE FUNCTION fn_audit_trigger();
