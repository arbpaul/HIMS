# Hospital Management System API Documentation

Welcome to our comprehensive Hospital Management System API. This documentation covers all available endpoints and features across different user roles.

## Getting Started

Our system supports three main user types, each with specific access levels:
- **Admin** - Complete system oversight and management
- **Doctor** - Medical operations and patient care
- **Receptionist** - Front desk operations and patient services

### Base URL
```
https://hims-50dp.onrender.com
```

### Authentication
Most endpoints require authentication. Include your JWT token in the Authorization header:
```
Authorization: Bearer your_jwt_token_here
```

## Admin Endpoints

Admins have full access to system management, user control, and operational oversight.

### Authentication
**POST** `/admin/login`
- Admin login and token generation
- No authentication required

### Dashboard & Reports
**GET** `/admin/dashboard`
- Retrieve dashboard statistics and overview data
- Requires admin authentication

**GET** `/admin/reports`
- Generate comprehensive system reports
- Includes patient analytics, financial data, and operational metrics
- Requires admin authentication

### Doctor Management
**POST** `/admin/add-doctor`
- Add new doctor to the system
- Supports image upload via multipart/form-data
- Requires admin authentication

**GET** `/admin/all-doctors`
- Fetch complete list of registered doctors
- Includes availability status and specialization
- Requires admin authentication

**PUT** `/admin/update-doctor/:id`
- Update existing doctor information
- Supports profile image updates
- Requires admin authentication

**DELETE** `/admin/delete-doctor/:id`
- Remove doctor from system
- Requires admin authentication

**POST** `/admin/change-availability`
- Modify doctor availability status
- Requires admin authentication

### Appointment Management
**GET** `/admin/appointments`
- View all system appointments
- Supports filtering and pagination
- Requires admin authentication

**POST** `/admin/cancel-appointment`
- Cancel any appointment in the system
- Requires admin authentication

**POST** `/admin/complete-appointment`
- Mark appointment as completed
- Requires admin authentication

### Patient Management
**GET** `/admin/all-patients`
- Retrieve complete patient database
- Requires admin authentication

**GET** `/admin/patient/:id`
- Get detailed patient information
- Requires admin authentication

**PUT** `/admin/update-patient/:id`
- Update patient records
- Requires admin authentication

**DELETE** `/admin/delete-patient/:id`
- Remove patient from system
- Requires admin authentication

### Department Management
**GET** `/admin/departments`
- List all hospital departments
- Requires admin authentication

**POST** `/admin/add-department`
- Create new department
- Requires admin authentication

**PUT** `/admin/update-department/:id`
- Modify department details
- Requires admin authentication

**DELETE** `/admin/delete-department/:id`
- Remove department
- Requires admin authentication

### Prescription Oversight
**GET** `/admin/prescriptions`
- View all prescriptions system-wide
- Requires admin authentication

**PATCH** `/admin/prescription-status/:id`
- Update prescription status (approved, pending, completed)
- Requires admin authentication

### Financial Management
**GET** `/admin/invoices`
- View all system invoices
- Requires admin authentication

**POST** `/admin/create-invoice`
- Generate new invoice
- Requires admin authentication

**PATCH** `/admin/invoice-status/:id`
- Update invoice payment status
- Requires admin authentication

### System Settings
**GET** `/admin/settings`
- Retrieve hospital configuration settings
- Requires admin authentication

**PUT** `/admin/update-settings`
- Modify system settings
- Requires admin authentication

### User Management
**GET** `/admin/users`
- List all system users across roles
- Requires admin authentication

**PATCH** `/admin/users/:id/role`
- Change user role permissions
- Requires admin authentication

**PATCH** `/admin/users/:id/status`
- Activate/deactivate user accounts
- Requires admin authentication

**DELETE** `/admin/users/:id`
- Remove user from system
- Requires admin authentication

## Doctor Endpoints

Doctors can manage their patients, appointments, and medical documentation.

### Authentication & Public Access
**POST** `/doctor/login`
- Doctor authentication
- No authentication required

**GET** `/doctor/list`
- Public endpoint for available doctors
- No authentication required

### Dashboard
**POST** `/doctor/dashboard`
- Personal dashboard with appointment summary and patient updates
- Requires doctor authentication

### Appointment Management
**POST** `/doctor/appointments`
- View personal appointment schedule
- Requires doctor authentication

**POST** `/doctor/cancel-appointment`
- Cancel appointments
- Requires doctor authentication

**POST** `/doctor/complete-appointment`
- Mark appointments as completed
- Requires doctor authentication

**POST** `/doctor/reschedule-appointment`
- Change appointment timing
- Requires doctor authentication

### Patient Care
**POST** `/doctor/patients`
- List patients under doctor's care
- Requires doctor authentication

**POST** `/doctor/patient-history`
- Access complete medical history
- Requires doctor authentication

**POST** `/doctor/patient-notes`
- View existing medical notes
- Requires doctor authentication

**POST** `/doctor/add-medical-note`
- Add new medical observations
- Requires doctor authentication

### Prescription Management
**POST** `/doctor/create-prescription`
- Write new prescriptions
- Requires doctor authentication

**POST** `/doctor/prescriptions`
- View prescription history
- Requires doctor authentication

### Profile Management
**POST** `/doctor/profile`
- View personal profile information
- Requires doctor authentication

**POST** `/doctor/update-profile`
- Update profile details
- Requires doctor authentication

**POST** `/doctor/update-image`
- Upload new profile picture
- Supports image upload
- Requires doctor authentication

### Availability Control
**POST** `/doctor/change-availability`
- Update availability status for appointments
- Requires doctor authentication

## Receptionist Endpoints

Receptionists handle front desk operations, patient registration, and appointment coordination.

### Authentication
**POST** `/receptionist/login`
- Receptionist system access
- No authentication required

### Dashboard
**POST** `/receptionist/dashboard`
- Front desk overview with daily operations summary
- Requires receptionist authentication

### Patient Registration & Management
**POST** `/receptionist/patient-registration`
- Register new patients in the system
- Requires receptionist authentication

**POST** `/receptionist/update-patient`
- Modify existing patient information
- Requires receptionist authentication

**POST** `/receptionist/get-all-patients`
- Access complete patient directory
- Requires receptionist authentication

**POST** `/receptionist/search-patients`
- Search patients by various criteria
- Requires receptionist authentication

### Appointment Coordination
**POST** `/receptionist/appointments`
- Manage all appointment scheduling
- Requires receptionist authentication

**POST** `/receptionist/book-appointment`
- Schedule new patient appointments
- Requires receptionist authentication

**POST** `/receptionist/cancel-appointment`
- Cancel patient appointments
- Requires receptionist authentication

**POST** `/receptionist/reschedule-appointment`
- Change appointment times
- Requires receptionist authentication

**POST** `/receptionist/todays-appointments`
- View daily appointment schedule
- Requires receptionist authentication

**POST** `/receptionist/doctor-availability`
- Check doctor scheduling availability
- Requires receptionist authentication

**POST** `/receptionist/doctors`
- List available doctors
- Requires receptionist authentication

### Patient Flow Management
**POST** `/receptionist/check-in-patient`
- Process patient arrival
- Requires receptionist authentication

**POST** `/receptionist/check-out-patient`
- Complete patient visit
- Requires receptionist authentication


### Financial Operations
**POST** `/receptionist/billing`
- Access billing information
- Requires receptionist authentication

**POST** `/receptionist/generate-bill`
- Create patient bills
- Requires receptionist authentication

### Reporting
**POST** `/receptionist/reports`
- Generate front desk operational reports
- Requires receptionist authentication

## Error Handling

Our API returns standard HTTP status codes. Common responses include:

- **200** - Success
- **201** - Created successfully
- **400** - Bad request (check your data)
- **401** - Unauthorized (check your token)
- **403** - Forbidden (insufficient permissions)
- **404** - Not found
- **500** - Server error

Error responses include helpful messages:
```json
{
  "success": false,
  "message": "Patient not found with provided ID",
  "error": "PATIENT_NOT_FOUND"
}
```

