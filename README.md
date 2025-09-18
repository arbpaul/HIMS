# Hospital Information Management System (HIMS)

A comprehensive web-based hospital management system designed to streamline healthcare operations, patient management, and administrative processes.

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [System Requirements](#system-requirements)
- [Installation Guide](#installation-guide)
- [Deployment Instructions](#deployment-instructions)
- [User Roles & Permissions](#user-roles--permissions)
- 
## Overview

HIMS is a full-stack web application that digitizes hospital operations, providing efficient management tools for healthcare professionals. The system handles patient records, appointment scheduling, medical history tracking, and administrative workflows.

### Key Objectives
- Streamline patient registration and management
- Automate appointment scheduling and tracking
- Maintain comprehensive medical records
- Generate reports and analytics
- Ensure data security and HIPAA compliance

## Features

### Patient Management
- Patient registration with detailed demographics
- Medical history tracking and updates
- Insurance information management
- Emergency contact maintenance
- Patient search and filtering capabilities

### Appointment System
- Online appointment booking
- Schedule management for doctors
- Appointment status tracking (confirmed, cancelled, completed)
- Automated reminders and notifications
- Calendar integration


### User Management
- Role-based access control (Admin, Doctor, Receptionist)
- User authentication and authorization
- Profile management
- Activity logging and audit trails

### Reporting & Analytics
- Patient statistics and demographics
- Appointment analytics
- Revenue reports
- Treatment outcome tracking
- Custom report generation

### Administrative Features
- Department management
- Doctor scheduling and availability
- Billing integration support
- System configuration settings

## Technology Stack

### Frontend
- **Framework**: React.js 
- **Styling**: Tailwind
- **Routing**: React Router
- **HTTP Client**: Axios
- **Build Tool**: Vite

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MySQL
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcrypt
- **File Upload**: cloudinary


### Development Tools
- **Version Control**: Git
- **Package Manager**: npm/yarn
- **Code Editor**: VS Code (recommended)
- **API Testing**: Postman
- **Database Client**: phpMyAdmin/MySQL 

## System Requirements

### Development Environment
- Node.js (v14 or higher)
- npm (v6 or higher)
- MySQL (v8.0 or higher)
- Web browser (Chrome, Firefox, Safari)

### Production Environment
- Web server (Apache/Nginx)
- MySQL database server
- SSL certificate (recommended)
- Domain name
- Hosting service (shared/VPS/cloud)

## Installation Guide

### Step 1: Clone Repository
git clone https://github.com/yourusername/hims-project.git
cd hims-project

text

### Step 2: Install Dependencies

**Backend Setup:**
cd backend
npm install

text

**Frontend Setup:**
cd frontend
npm install

text

### Step 3: Database Configuration
1. Create a MySQL database named `hims_db`
2. Import the provided SQL file:
mysql -u username -p hims_db < database/hims_schema.sql

text

### Step 4: Environment Configuration
Create `.env` file in the backend directory:
DB_HOST=localhost
DB_USER=your_username
DB_PASS=your_password
DB_NAME=hims_db
JWT_SECRET=your_jwt_secret_key
PORT=3001
NODE_ENV=development

text

### Step 5: Start Development Servers

**Backend:**
cd backend
nodemon server.js

Server runs on https://hims-50dp.onrender.com
text

**Frontend:**
cd frontend
npm run dev

Application runs on https://frontendhims.softgoway.in/#/



## Deployment Instructions

### Database Setup (Production)

1. **Create Production Database**
   - Log into phpMyAdmin dashboard
   - Create new database (e.g., `hims_production`)
   - Import SQL schema file via Import tab
   - Note database credentials for backend configuration

### Backend Deployment

2. **Server Configuration**
   - Deploy backend code to hosting platform (Render/Heroku/VPS)
   - Install production dependencies: `npm install --production`
   - Configure environment variables:
     ```
     DB_HOST=production_host
     DB_USER=production_user
     DB_PASS=production_password
     DB_NAME=hims_production
     JWT_SECRET=secure_jwt_secret
     PORT=3001
     NODE_ENV=production
     ```
   - Start backend service and verify API accessibility

### Frontend Deployment

3. **Build and Deploy**
   - Generate production build: `npm run build`
   - Access hosting via cPanel/FTP client
   - Upload build folder contents to `public_html/`
   - Update frontend config to point to production backend URL
   - Test application functionality across all browsers

### Post-Deployment Testing

4. **System Verification**
   - Test user authentication for all roles
   - Verify database connectivity and data persistence
   - Check API endpoints and error handling
   - Validate responsive design on mobile devices
   - Confirm email notifications and system alerts

## User Roles & Permissions

### Administrator
- Full system access and configuration
- User management and role assignment
- System reports and analytics
- Database backup and maintenance
- Security settings and audit logs

### Doctor
- Patient medical records access
- Appointment management
- Prescription writing and management
- Treatment plan creation
- Medical report generation

### Receptionist
- Patient registration and check-in
- Appointment scheduling and management
- Basic patient information updates
- Insurance verification
- Front desk operations



![alt text](HIMS_ER.png)