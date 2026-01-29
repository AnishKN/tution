# TUITION CENTER MANAGEMENT SYSTEM
## Backend API Documentation

---

## Table of Contents
1. [Technology Stack](#technology-stack)
2. [Project Structure](#project-structure)
3. [Authentication & Authorization](#authentication--authorization)
4. [API Endpoints](#api-endpoints)
   - [Auth APIs](#auth-apis)
   - [Admin APIs](#admin-apis)
   - [Tuition Center APIs](#tuition-center-apis)
5. [Error Handling](#error-handling)
6. [Security Best Practices](#security-best-practices)

---

## Technology Stack

- **Backend Framework**: Node.js with Express.js
- **Database**: MySQL
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcrypt
- **Validation**: express-validator
- **Environment Variables**: dotenv

---

## Project Structure

```
backend/
├── config/
│   └── database.js          # MySQL connection configuration
├── middleware/
│   ├── auth.js              # JWT authentication middleware
│   └── validate.js          # Request validation middleware
├── routes/
│   ├── auth.routes.js       # Authentication routes
│   ├── admin.routes.js      # Admin routes
│   └── center.routes.js     # Tuition center routes
├── controllers/
│   ├── auth.controller.js   # Authentication logic
│   ├── admin.controller.js  # Admin operations
│   └── center.controller.js # Tuition center operations
├── models/
│   ├── admin.model.js       # Admin database queries
│   ├── center.model.js      # Tuition center database queries
│   └── student.model.js     # Student database queries
├── utils/
│   ├── jwt.js               # JWT token generation/verification
│   ├── password.js          # Password hashing utilities
│   └── idGenerator.js       # User ID generation
├── .env                     # Environment variables
├── app.js                   # Express app setup
└── server.js                # Server entry point
```

---

## Authentication & Authorization

### JWT Token Structure
```javascript
{
  userId: <id>,
  role: 'admin' | 'center',
  email: <email>,
  iat: <issued_at>,
  exp: <expires_at>
}
```

### Middleware Usage
- **authenticateToken**: Verifies JWT token
- **authorizeAdmin**: Ensures user is admin
- **authorizeCenter**: Ensures user is tuition center

---

## API Endpoints

### Base URL
```
http://localhost:5000/api
```

---

## AUTH APIS

### 1. Admin Login
**Endpoint**: `POST /auth/admin/login`

**Request Body**:
```json
{
  "username": "admin",
  "password": "Admin@123"
}
```

**Response (200 OK)**:
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "admin": {
      "admin_id": 1,
      "username": "admin",
      "email": "admin@system.com",
      "full_name": "System Administrator"
    }
  }
}
```

**Error Responses**:
- `400`: Invalid credentials
- `404`: Admin not found

---

### 2. Tuition Center Login
**Endpoint**: `POST /auth/center/login`

**Request Body**:
```json
{
  "user_id": "smartkids001",
  "password": "Center@123"
}
```

**Response (200 OK)**:
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "center": {
      "center_id": 1,
      "center_name": "Smart Kids Academy",
      "email": "admin@smartkids.com",
      "user_id": "smartkids001"
    }
  }
}
```

**Error Responses**:
- `400`: Invalid credentials
- `403`: Account not approved yet
- `404`: Center not found

---

### 3. Tuition Center Registration
**Endpoint**: `POST /auth/center/register`

**Request Body**:
```json
{
  "center_name": "Bright Future Academy",
  "email": "info@brightfuture.com",
  "phone": "9876543210",
  "address": "123 Main Street, City, State - 123456",
  "contact_person": "John Doe",
  "description": "A leading tuition center for students"
}
```

**Response (201 Created)**:
```json
{
  "success": true,
  "message": "Registration submitted successfully. Admin will review and approve your account.",
  "data": {
    "center_id": 5,
    "center_name": "Bright Future Academy",
    "email": "info@brightfuture.com",
    "registration_status": "pending"
  }
}
```

**Error Responses**:
- `400`: Validation errors
- `409`: Email already registered

---

## ADMIN APIS

### 4. Get All Tuition Centers
**Endpoint**: `GET /admin/centers`

**Headers**: 
```
Authorization: Bearer <admin_token>
```

**Query Parameters** (Optional):
- `status`: Filter by registration_status (pending, approved, rejected)
- `page`: Page number (default: 1)
- `limit`: Results per page (default: 10)
- `search`: Search by center name or email

**Example**: `GET /admin/centers?status=pending&page=1&limit=10`

**Response (200 OK)**:
```json
{
  "success": true,
  "message": "Tuition centers retrieved successfully",
  "data": {
    "centers": [
      {
        "center_id": 1,
        "center_name": "Bright Future Academy",
        "email": "info@brightfuture.com",
        "phone": "9876543210",
        "address": "123 Main Street, City",
        "user_id": null,
        "registration_status": "pending",
        "created_by": "self",
        "created_at": "2024-01-15T10:30:00.000Z",
        "student_count": 0
      }
    ],
    "pagination": {
      "current_page": 1,
      "total_pages": 3,
      "total_records": 25,
      "per_page": 10
    }
  }
}
```

---

### 5. Get Single Tuition Center Details
**Endpoint**: `GET /admin/centers/:centerId`

**Headers**: 
```
Authorization: Bearer <admin_token>
```

**Response (200 OK)**:
```json
{
  "success": true,
  "message": "Center details retrieved successfully",
  "data": {
    "center_id": 1,
    "center_name": "Bright Future Academy",
    "email": "info@brightfuture.com",
    "phone": "9876543210",
    "address": "123 Main Street, City",
    "user_id": "bright001",
    "registration_status": "approved",
    "created_by": "self",
    "contact_person": "John Doe",
    "description": "A leading tuition center",
    "approved_by_admin_id": 1,
    "approved_at": "2024-01-16T14:20:00.000Z",
    "created_at": "2024-01-15T10:30:00.000Z",
    "student_count": 45
  }
}
```

---

### 6. Approve Tuition Center
**Endpoint**: `POST /admin/centers/:centerId/approve`

**Headers**: 
```
Authorization: Bearer <admin_token>
```

**Request Body**:
```json
{
  "user_id": "bright001",
  "password": "BrightFuture@123"
}
```

**Response (200 OK)**:
```json
{
  "success": true,
  "message": "Tuition center approved successfully",
  "data": {
    "center_id": 1,
    "center_name": "Bright Future Academy",
    "user_id": "bright001",
    "registration_status": "approved",
    "approved_at": "2024-01-16T14:20:00.000Z"
  }
}
```

**Error Responses**:
- `400`: User ID already exists or validation errors
- `404`: Center not found

---

### 7. Reject Tuition Center
**Endpoint**: `POST /admin/centers/:centerId/reject`

**Headers**: 
```
Authorization: Bearer <admin_token>
```

**Request Body**:
```json
{
  "rejection_reason": "Incomplete documentation provided"
}
```

**Response (200 OK)**:
```json
{
  "success": true,
  "message": "Tuition center rejected",
  "data": {
    "center_id": 1,
    "registration_status": "rejected",
    "rejection_reason": "Incomplete documentation provided"
  }
}
```

---

### 8. Create Tuition Center (By Admin)
**Endpoint**: `POST /admin/centers/create`

**Headers**: 
```
Authorization: Bearer <admin_token>
```

**Request Body**:
```json
{
  "center_name": "Excel Learning Center",
  "email": "contact@excellearning.com",
  "phone": "9876543211",
  "address": "456 Park Avenue, City, State",
  "contact_person": "Jane Smith",
  "description": "Premium learning center",
  "user_id": "excel001",
  "password": "Excel@123"
}
```

**Response (201 Created)**:
```json
{
  "success": true,
  "message": "Tuition center created and approved successfully",
  "data": {
    "center_id": 6,
    "center_name": "Excel Learning Center",
    "email": "contact@excellearning.com",
    "user_id": "excel001",
    "password": "Excel@123",
    "registration_status": "approved",
    "created_by": "admin"
  }
}
```

---

### 9. Update Tuition Center
**Endpoint**: `PUT /admin/centers/:centerId`

**Headers**: 
```
Authorization: Bearer <admin_token>
```

**Request Body**:
```json
{
  "center_name": "Bright Future Academy Updated",
  "phone": "9876543299",
  "address": "New Address",
  "contact_person": "John Doe Jr."
}
```

**Response (200 OK)**:
```json
{
  "success": true,
  "message": "Tuition center updated successfully",
  "data": {
    "center_id": 1,
    "center_name": "Bright Future Academy Updated"
  }
}
```

---

### 10. Delete Tuition Center
**Endpoint**: `DELETE /admin/centers/:centerId`

**Headers**: 
```
Authorization: Bearer <admin_token>
```

**Response (200 OK)**:
```json
{
  "success": true,
  "message": "Tuition center deleted successfully"
}
```

**Note**: This will also delete all students associated with the center (CASCADE DELETE)

---

### 11. Get All Students (Admin View)
**Endpoint**: `GET /admin/students`

**Headers**: 
```
Authorization: Bearer <admin_token>
```

**Query Parameters** (Optional):
- `center_id`: Filter by tuition center
- `status`: Filter by student status (active, inactive, graduated, dropped)
- `grade`: Filter by grade
- `page`: Page number (default: 1)
- `limit`: Results per page (default: 20)
- `search`: Search by student name

**Example**: `GET /admin/students?center_id=1&status=active&page=1`

**Response (200 OK)**:
```json
{
  "success": true,
  "message": "Students retrieved successfully",
  "data": {
    "students": [
      {
        "student_id": 1,
        "student_name": "Rahul Kumar",
        "date_of_birth": "2010-05-15",
        "gender": "male",
        "email": "rahul@email.com",
        "phone": "9123456789",
        "grade": "8th",
        "section": "A",
        "status": "active",
        "center_id": 1,
        "center_name": "Bright Future Academy",
        "enrollment_date": "2024-01-15",
        "parent_name": "Mr. Kumar",
        "parent_phone": "9123456788"
      }
    ],
    "pagination": {
      "current_page": 1,
      "total_pages": 5,
      "total_records": 95,
      "per_page": 20
    }
  }
}
```

---

### 12. Get Students by Center
**Endpoint**: `GET /admin/centers/:centerId/students`

**Headers**: 
```
Authorization: Bearer <admin_token>
```

**Query Parameters** (Optional):
- `status`: Filter by status
- `grade`: Filter by grade
- `page`: Page number
- `limit`: Results per page

**Response (200 OK)**:
```json
{
  "success": true,
  "message": "Students retrieved successfully",
  "data": {
    "center": {
      "center_id": 1,
      "center_name": "Bright Future Academy"
    },
    "students": [
      {
        "student_id": 1,
        "student_name": "Rahul Kumar",
        "grade": "8th",
        "section": "A",
        "status": "active",
        "enrollment_date": "2024-01-15"
      }
    ],
    "pagination": {
      "current_page": 1,
      "total_pages": 2,
      "total_records": 45,
      "per_page": 20
    }
  }
}
```

---

### 13. Generate User ID
**Endpoint**: `POST /admin/generate-userid`

**Headers**: 
```
Authorization: Bearer <admin_token>
```

**Request Body**:
```json
{
  "center_name": "Bright Future Academy"
}
```

**Response (200 OK)**:
```json
{
  "success": true,
  "message": "User ID generated successfully",
  "data": {
    "user_id": "bright001"
  }
}
```

**Note**: Generates a unique user ID based on center name + random number

---

### 14. Generate Password
**Endpoint**: `POST /admin/generate-password`

**Headers**: 
```
Authorization: Bearer <admin_token>
```

**Response (200 OK)**:
```json
{
  "success": true,
  "message": "Password generated successfully",
  "data": {
    "password": "Brt#45Kx9"
  }
}
```

**Note**: Generates a secure random password (uppercase + lowercase + numbers + special chars)

---

## TUITION CENTER APIS

### 15. Get Center Dashboard
**Endpoint**: `GET /center/dashboard`

**Headers**: 
```
Authorization: Bearer <center_token>
```

**Response (200 OK)**:
```json
{
  "success": true,
  "message": "Dashboard data retrieved successfully",
  "data": {
    "center_info": {
      "center_id": 1,
      "center_name": "Bright Future Academy",
      "email": "info@brightfuture.com",
      "phone": "9876543210"
    },
    "statistics": {
      "total_students": 45,
      "active_students": 42,
      "inactive_students": 2,
      "graduated_students": 1
    }
  }
}
```

---

### 16. Add Student
**Endpoint**: `POST /center/students`

**Headers**: 
```
Authorization: Bearer <center_token>
```

**Request Body**:
```json
{
  "student_name": "Priya Sharma",
  "date_of_birth": "2011-08-22",
  "gender": "female",
  "email": "priya@email.com",
  "phone": "9123456790",
  "address": "789 Student Street, City",
  "grade": "7th",
  "section": "B",
  "roll_number": "7B-025",
  "school_name": "XYZ Public School",
  "parent_name": "Mrs. Sharma",
  "parent_phone": "9123456791",
  "parent_email": "sharma@email.com",
  "enrollment_date": "2024-01-20",
  "notes": "Good in mathematics"
}
```

**Response (201 Created)**:
```json
{
  "success": true,
  "message": "Student added successfully",
  "data": {
    "student_id": 25,
    "student_name": "Priya Sharma",
    "grade": "7th",
    "section": "B",
    "enrollment_date": "2024-01-20",
    "status": "active"
  }
}
```

---

### 17. Get All Students (By Center)
**Endpoint**: `GET /center/students`

**Headers**: 
```
Authorization: Bearer <center_token>
```

**Query Parameters** (Optional):
- `status`: Filter by status (active, inactive, graduated, dropped)
- `grade`: Filter by grade
- `section`: Filter by section
- `page`: Page number (default: 1)
- `limit`: Results per page (default: 20)
- `search`: Search by name or roll number

**Example**: `GET /center/students?status=active&grade=8th&page=1`

**Response (200 OK)**:
```json
{
  "success": true,
  "message": "Students retrieved successfully",
  "data": {
    "students": [
      {
        "student_id": 1,
        "student_name": "Rahul Kumar",
        "date_of_birth": "2010-05-15",
        "gender": "male",
        "email": "rahul@email.com",
        "phone": "9123456789",
        "grade": "8th",
        "section": "A",
        "roll_number": "8A-012",
        "school_name": "ABC School",
        "parent_name": "Mr. Kumar",
        "parent_phone": "9123456788",
        "enrollment_date": "2024-01-15",
        "status": "active",
        "created_at": "2024-01-15T10:00:00.000Z"
      }
    ],
    "pagination": {
      "current_page": 1,
      "total_pages": 3,
      "total_records": 45,
      "per_page": 20
    }
  }
}
```

---

### 18. Get Single Student
**Endpoint**: `GET /center/students/:studentId`

**Headers**: 
```
Authorization: Bearer <center_token>
```

**Response (200 OK)**:
```json
{
  "success": true,
  "message": "Student details retrieved successfully",
  "data": {
    "student_id": 1,
    "student_name": "Rahul Kumar",
    "date_of_birth": "2010-05-15",
    "gender": "male",
    "email": "rahul@email.com",
    "phone": "9123456789",
    "address": "Student Address",
    "grade": "8th",
    "section": "A",
    "roll_number": "8A-012",
    "school_name": "ABC School",
    "parent_name": "Mr. Kumar",
    "parent_phone": "9123456788",
    "parent_email": "kumar@email.com",
    "enrollment_date": "2024-01-15",
    "status": "active",
    "notes": "Excellent student",
    "created_at": "2024-01-15T10:00:00.000Z",
    "updated_at": "2024-01-15T10:00:00.000Z"
  }
}
```

---

### 19. Update Student
**Endpoint**: `PUT /center/students/:studentId`

**Headers**: 
```
Authorization: Bearer <center_token>
```

**Request Body** (All fields optional):
```json
{
  "student_name": "Rahul Kumar Updated",
  "phone": "9123456799",
  "grade": "9th",
  "section": "A",
  "status": "active",
  "notes": "Promoted to 9th grade"
}
```

**Response (200 OK)**:
```json
{
  "success": true,
  "message": "Student updated successfully",
  "data": {
    "student_id": 1,
    "student_name": "Rahul Kumar Updated",
    "grade": "9th"
  }
}
```

---

### 20. Delete Student
**Endpoint**: `DELETE /center/students/:studentId`

**Headers**: 
```
Authorization: Bearer <center_token>
```

**Response (200 OK)**:
```json
{
  "success": true,
  "message": "Student deleted successfully"
}
```

---

### 21. Update Center Profile
**Endpoint**: `PUT /center/profile`

**Headers**: 
```
Authorization: Bearer <center_token>
```

**Request Body** (All fields optional):
```json
{
  "center_name": "Bright Future Academy - Updated",
  "phone": "9876543299",
  "address": "New Address, City",
  "contact_person": "John Doe Jr.",
  "description": "Updated description"
}
```

**Response (200 OK)**:
```json
{
  "success": true,
  "message": "Profile updated successfully",
  "data": {
    "center_id": 1,
    "center_name": "Bright Future Academy - Updated",
    "phone": "9876543299"
  }
}
```

---

### 22. Change Password
**Endpoint**: `POST /center/change-password`

**Headers**: 
```
Authorization: Bearer <center_token>
```

**Request Body**:
```json
{
  "current_password": "OldPassword@123",
  "new_password": "NewPassword@456"
}
```

**Response (200 OK)**:
```json
{
  "success": true,
  "message": "Password changed successfully"
}
```

**Error Responses**:
- `400`: Current password incorrect
- `400`: New password too weak

---

## Error Handling

### Standard Error Response Format
```json
{
  "success": false,
  "message": "Error message here",
  "errors": [
    {
      "field": "email",
      "message": "Invalid email format"
    }
  ]
}
```

### HTTP Status Codes
- `200`: Success
- `201`: Created
- `400`: Bad Request (validation errors)
- `401`: Unauthorized (missing/invalid token)
- `403`: Forbidden (insufficient permissions)
- `404`: Not Found
- `409`: Conflict (duplicate entry)
- `500`: Internal Server Error

---

## Security Best Practices

### 1. Password Requirements
- Minimum 8 characters
- At least 1 uppercase letter
- At least 1 lowercase letter
- At least 1 number
- At least 1 special character

### 2. JWT Token
- Expires in 24 hours (configurable)
- Stored securely on client side
- Include in Authorization header: `Bearer <token>`

### 3. Password Hashing
- Use bcrypt with salt rounds = 10
- Never store plain text passwords

### 4. Input Validation
- Validate all inputs on server side
- Sanitize data before database operations
- Use prepared statements to prevent SQL injection

### 5. CORS
- Configure allowed origins
- Set proper headers

### 6. Rate Limiting
- Implement rate limiting on login endpoints
- Prevent brute force attacks

### 7. Environment Variables
```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=tuition_center_db
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRE=24h
PORT=5000
```

---

## Additional Notes

### User ID Format
Generated based on center name:
- Take first 6 letters of center name (lowercase)
- Remove spaces and special characters
- Add 3 random digits
- Example: "Bright Future" → "bright001"

### Password Generation
- Length: 10 characters
- Mix of uppercase, lowercase, numbers, special chars
- Example: "Brt#45Kx9"

### Pagination
- Default page size: 20 records
- Can be customized via `limit` parameter
- Maximum limit: 100 records per page

---

## Testing Recommendations

1. **Unit Tests**: Test individual functions and models
2. **Integration Tests**: Test API endpoints
3. **Authentication Tests**: Verify JWT token generation and validation
4. **Authorization Tests**: Ensure role-based access control
5. **Validation Tests**: Test input validation and error handling

---

## API Collection

For easier testing, you can use the following tools:
- **Postman**: Import collection with all endpoints
- **Insomnia**: REST client for API testing
- **Thunder Client**: VS Code extension

---

**End of API Documentation**
