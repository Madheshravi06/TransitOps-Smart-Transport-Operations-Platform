# TransitOps API Endpoints Documentation

All requests expect `Content-Type: application/json` and require a `Bearer <token>` header for authorization (except public endpoints).

## Public Routes

### 1. Authentication Login
- **URL**: `/api/auth/login`
- **Method**: `POST`
- **Body**:
  ```json
  { "email": "manager@transitops.com", "password": "password123" }
  ```
- **Response (200 OK)**:
  ```json
  {
    "accessToken": "eyJhbG...",
    "refreshToken": "eyJhbG...",
    "user": { "id": "1", "email": "manager@transitops.com", "name": "Elena Rostova", "role": "FleetManager" }
  }
  ```

---

## Protected Routes

### 2. Dashboard KPIs
- **URL**: `/api/dashboard/kpis`
- **Method**: `GET`
- **Response (200 OK)**:
  ```json
  {
    "kpis": {
      "totalVehicles": 5,
      "availableVehicles": 3,
      "vehiclesOnTrip": 1,
      "vehiclesInShop": 1,
      "retiredVehicles": 0,
      "driversAvailable": 3,
      "driversOnTrip": 1,
      "pendingTrips": 1,
      "completedTrips": 1,
      "fleetUtilization": 25.0,
      "totalRevenue": 17300,
      "totalFuelCost": 475,
      "totalMaintCost": 450,
      "netProfit": 16375
    },
    "recentActivities": [],
    "notifications": []
  }
  ```

### 3. Vehicles Registry
- **URL**: `/api/vehicles`
- **Method**: `GET` | `POST`
- **Methods Protected by Roles**: `POST` (Admin/FleetManager), `PUT` (Admin/FleetManager), `DELETE` (Admin only)
- **AI Prediction Endpoint**: `/api/vehicles/:id/predict` (GET)

### 4. Driver Management
- **URL**: `/api/drivers`
- **Method**: `GET` | `POST`
- **Methods Protected by Roles**: `POST`/`PUT` (Admin/FleetManager/SafetyOfficer), `DELETE` (Admin only)

### 5. Trip Management & Lifecycles
- **Create Trip**: `POST /api/trips`
- **Dispatch Trip**: `POST /api/trips/:id/dispatch`
- **Complete Trip**: `POST /api/trips/:id/complete`
- **Cancel Trip**: `POST /api/trips/:id/cancel`
- *Transitions vehicle and driver status automatically on actions.*

### 6. Maintenance Management
- **Get Logs**: `GET /api/maintenance`
- **Log Maintenance**: `POST /api/maintenance` (Puts vehicle to `InShop`)
- **Complete Maintenance**: `POST /api/maintenance/:id/complete` (Puts vehicle back to `Available`)
