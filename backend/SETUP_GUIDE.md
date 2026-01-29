# TUITION CENTER MANAGEMENT SYSTEM
## Installation & Setup Guide

---

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Database Setup](#database-setup)
3. [Backend Setup](#backend-setup)
4. [Testing the API](#testing-the-api)
5. [Project Structure](#project-structure)
6. [Common Issues & Solutions](#common-issues--solutions)

---

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v14 or higher) - [Download](https://nodejs.org/)
- **MySQL** (v5.7 or higher) - [Download](https://dev.mysql.com/downloads/)
- **npm** (comes with Node.js)
- **Postman** or similar API testing tool (optional)

---

## Database Setup

### Step 1: Create MySQL Database

1. Open MySQL command line or MySQL Workbench
2. Create the database:

```sql
CREATE DATABASE tuition_center_db;
USE tuition_center_db;
```

### Step 2: Run Schema SQL

Execute the `database_schema.sql` file:

```bash
# From command line
mysql -u root -p tuition_center_db < database_schema.sql

# OR copy and paste the content directly in MySQL Workbench
```

This will create:
- `admins` table
- `tuition_centers` table
- `students` table
- Default admin account (username: `admin`, password: `Admin@123`)
- Sample data for testing

### Step 3: Verify Database

```sql
-- Check tables
SHOW TABLES;

-- Check admin account
SELECT * FROM admins;

-- Check sample data
SELECT * FROM tuition_centers;
SELECT * FROM students;
```

---

## Backend Setup

### Step 1: Install Dependencies

```bash
# Navigate to backend directory
cd backend

# Install all dependencies
npm install
```

This will install:
- express
- mysql2
- bcrypt
- jsonwebtoken
- dotenv
- cors
- express-validator
- helmet
- express-rate-limit

### Step 2: Configure Environment Variables

1. Copy the `.env.example` file to `.env`:

```bash
cp .env.example .env
```

2. Edit `.env` file with your database credentials:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=tuition_center_db
DB_PORT=3306

# JWT Configuration
JWT_SECRET=your_super_secret_key_change_this_in_production
JWT_EXPIRE=24h

# CORS Configuration
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### Step 3: Start the Server

**Development Mode (with auto-restart):**
```bash
npm run dev
```

**Production Mode:**
```bash
npm start
```

You should see:
```
╔═══════════════════════════════════════════════════╗
║  Tuition Center Management System - Backend API  ║
╚═══════════════════════════════════════════════════╝
  
✓ Database connected successfully
  Server running on port: 5000
  Environment: development
  
  API Base URL: http://localhost:5000/api
```

---

## Testing the API

### Method 1: Using cURL

**Test Server:**
```bash
curl http://localhost:5000/
```

**Admin Login:**
```bash
curl -X POST http://localhost:5000/api/auth/admin/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "password": "Admin@123"
  }'
```

**Get All Centers (requires admin token):**
```bash
curl http://localhost:5000/api/admin/centers \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Method 2: Using Postman

#### 1. Admin Login
- **Method:** POST
- **URL:** `http://localhost:5000/api/auth/admin/login`
- **Headers:** 
  - `Content-Type: application/json`
- **Body (raw JSON):**
```json
{
  "username": "admin",
  "password": "Admin@123"
}
```
- **Copy the token from response**

#### 2. Get All Tuition Centers
- **Method:** GET
- **URL:** `http://localhost:5000/api/admin/centers`
- **Headers:**
  - `Authorization: Bearer <paste_token_here>`

#### 3. Create Tuition Center
- **Method:** POST
- **URL:** `http://localhost:5000/api/admin/centers/create`
- **Headers:**
  - `Authorization: Bearer <token>`
  - `Content-Type: application/json`
- **Body:**
```json
{
  "center_name": "Test Academy",
  "email": "test@academy.com",
  "phone": "9876543210",
  "address": "123 Test Street",
  "contact_person": "Test Person",
  "user_id": "test001",
  "password": "Test@123"
}
```

### Method 3: Using Postman Collection

Import this collection into Postman:

```json
{
  "info": {
    "name": "Tuition Center API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Auth",
      "item": [
        {
          "name": "Admin Login",
          "request": {
            "method": "POST",
            "header": [],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"username\": \"admin\",\n  \"password\": \"Admin@123\"\n}",
              "options": {
                "raw": {
                  "language": "json"
                }
              }
            },
            "url": {
              "raw": "http://localhost:5000/api/auth/admin/login",
              "protocol": "http",
              "host": ["localhost"],
              "port": "5000",
              "path": ["api", "auth", "admin", "login"]
            }
          }
        }
      ]
    }
  ]
}
```

---

## Project Structure

```
tuition-center-backend/
├── config/
│   └── database.js              # MySQL connection
├── controllers/
│   ├── auth.controller.js       # Login & registration logic
│   ├── admin.controller.js      # Admin operations
│   └── center.controller.js     # Center operations
├── middleware/
│   ├── auth.js                  # JWT authentication
│   └── validate.js              # Request validation
├── routes/
│   ├── auth.routes.js           # Auth endpoints
│   ├── admin.routes.js          # Admin endpoints
│   └── center.routes.js         # Center endpoints
├── utils/
│   ├── jwt.js                   # JWT utilities
│   ├── password.js              # Password hashing
│   └── idGenerator.js           # ID/password generation
├── .env                         # Environment variables
├── .env.example                 # Environment template
├── app.js                       # Express app config
├── server.js                    # Server entry point
├── package.json                 # Dependencies
└── database_schema.sql          # Database schema
```

---

## Common Issues & Solutions

### Issue 1: Database Connection Failed

**Error:** `Error connecting to database: Access denied`

**Solution:**
- Check your database credentials in `.env`
- Ensure MySQL server is running
- Verify user has proper permissions:
```sql
GRANT ALL PRIVILEGES ON tuition_center_db.* TO 'root'@'localhost';
FLUSH PRIVILEGES;
```

### Issue 2: Port Already in Use

**Error:** `Port 5000 is already in use`

**Solution:**
- Change the PORT in `.env` file
- Or kill the process using port 5000:
```bash
# Linux/Mac
lsof -ti:5000 | xargs kill -9

# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

### Issue 3: JWT Token Expired

**Error:** `Invalid or expired token`

**Solution:**
- Login again to get a fresh token
- Adjust `JWT_EXPIRE` in `.env` for longer validity

### Issue 4: CORS Error

**Error:** `Not allowed by CORS`

**Solution:**
- Add your frontend URL to `ALLOWED_ORIGINS` in `.env`:
```env
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001
```

### Issue 5: Password Validation Failed

**Error:** `Password must contain at least one uppercase letter`

**Solution:**
- Ensure password meets requirements:
  - Minimum 8 characters
  - At least 1 uppercase letter
  - At least 1 lowercase letter
  - At least 1 number
  - At least 1 special character (!@#$%^&*)

---

## Default Credentials

### Admin Account
- **Username:** `admin`
- **Password:** `Admin@123`

### Sample Tuition Center (if loaded sample data)
- **User ID:** `smartkids001`
- **Password:** `Admin@123`

**IMPORTANT:** Change the default admin password in production!

---

## Next Steps

1. **Frontend Development:**
   - Create React app
   - Implement login pages
   - Build admin dashboard
   - Build center dashboard

2. **Security Enhancements:**
   - Change default admin password
   - Use strong JWT secret
   - Enable HTTPS in production
   - Implement refresh tokens

3. **Features to Add:**
   - Email notifications
   - File uploads (student photos, documents)
   - Attendance tracking
   - Fee management
   - Reports generation

---

## API Documentation

Full API documentation is available in `API_DOCUMENTATION.md`

**Key Endpoints:**
- Admin Login: `POST /api/auth/admin/login`
- Center Login: `POST /api/auth/center/login`
- Center Registration: `POST /api/auth/center/register`
- Get Centers: `GET /api/admin/centers`
- Add Student: `POST /api/center/students`

---

## Support

For issues or questions:
1. Check the API documentation
2. Review error logs in console
3. Verify database connectivity
4. Test with Postman/cURL

---

## License

This project is created for educational purposes.
