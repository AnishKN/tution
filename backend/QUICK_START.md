# QUICK START GUIDE

## 📦 What You Have Received

A complete Node.js + Express + MySQL backend for a Tuition Center Management System with:
- Database schema with sample data
- 22 API endpoints
- JWT authentication
- Role-based access control (Admin & Tuition Center)
- Complete CRUD operations
- Comprehensive documentation

---

## 🎯 File Structure Overview

```
tuition-center-backend/
│
├── 📄 README.md                    # Project overview
├── 📄 API_DOCUMENTATION.md         # Complete API reference (22 endpoints)
├── 📄 SETUP_GUIDE.md               # Detailed installation guide
├── 📄 database_schema.sql          # MySQL database schema
├── 📄 package.json                 # npm dependencies
├── 📄 .env.example                 # Environment variables template
├── 📄 app.js                       # Express app configuration
├── 📄 server.js                    # Server entry point
│
├── 📁 config/
│   └── database.js                 # MySQL connection setup
│
├── 📁 controllers/
│   ├── auth.controller.js          # Login & registration logic
│   ├── admin.controller.js         # Admin operations (11 functions)
│   └── center.controller.js        # Center operations (9 functions)
│
├── 📁 middleware/
│   ├── auth.js                     # JWT authentication & authorization
│   └── validate.js                 # Request validation handler
│
├── 📁 routes/
│   ├── auth.routes.js              # Authentication endpoints
│   ├── admin.routes.js             # Admin endpoints (14 routes)
│   └── center.routes.js            # Center endpoints (8 routes)
│
└── 📁 utils/
    ├── jwt.js                      # JWT token utilities
    ├── password.js                 # Password hashing & validation
    └── idGenerator.js              # User ID & password generation
```

---

## ⚡ Setup in 5 Steps

### Step 1: Create Database
```bash
mysql -u root -p
CREATE DATABASE tuition_center_db;
USE tuition_center_db;
SOURCE database_schema.sql;
EXIT;
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Configure Environment
```bash
cp .env.example .env
# Edit .env with your database credentials
```

### Step 4: Start Server
```bash
npm run dev
```

### Step 5: Test API
```bash
# Login as admin
curl -X POST http://localhost:5000/api/auth/admin/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"Admin@123"}'
```

---

## 🔑 API Endpoints Summary

### Authentication (3 endpoints)
- `POST /api/auth/admin/login` - Admin login
- `POST /api/auth/center/login` - Center login
- `POST /api/auth/center/register` - Center self-registration

### Admin APIs (14 endpoints)
- `GET /api/admin/centers` - Get all centers (with filters)
- `GET /api/admin/centers/:id` - Get single center
- `POST /api/admin/centers/create` - Create center (auto-approved)
- `POST /api/admin/centers/:id/approve` - Approve pending center
- `POST /api/admin/centers/:id/reject` - Reject pending center
- `PUT /api/admin/centers/:id` - Update center
- `DELETE /api/admin/centers/:id` - Delete center
- `GET /api/admin/students` - Get all students (all centers)
- `GET /api/admin/centers/:id/students` - Get center's students
- `POST /api/admin/generate-userid` - Generate user ID
- `POST /api/admin/generate-password` - Generate password

### Tuition Center APIs (8 endpoints)
- `GET /api/center/dashboard` - Dashboard statistics
- `GET /api/center/profile` - Get profile
- `PUT /api/center/profile` - Update profile
- `POST /api/center/change-password` - Change password
- `POST /api/center/students` - Add student
- `GET /api/center/students` - Get all students
- `GET /api/center/students/:id` - Get single student
- `PUT /api/center/students/:id` - Update student
- `DELETE /api/center/students/:id` - Delete student

---

## 📊 Database Tables

### admins
- admin_id, username, password, email, full_name
- **Default:** username: `admin`, password: `Admin@123`

### tuition_centers
- center_id, center_name, email, phone, address
- user_id, password (set by admin during approval)
- registration_status (pending/approved/rejected)
- created_by (self/admin)

### students
- student_id, center_id, student_name
- date_of_birth, gender, email, phone, address
- grade, section, roll_number, school_name
- parent_name, parent_phone, parent_email
- enrollment_date, status (active/inactive/graduated/dropped)

---

## 🔐 Security Features

✅ JWT authentication with 24-hour expiry
✅ bcrypt password hashing (10 salt rounds)
✅ Password strength validation
✅ Rate limiting on login (5 attempts per 15 min)
✅ CORS protection
✅ Helmet security headers
✅ SQL injection prevention (prepared statements)
✅ Input validation with express-validator

---

## 🎨 Features Highlights

### Admin Features
- View all tuition center registrations with filters
- Approve/reject registrations with credentials
- Create centers directly (auto-approved)
- Generate secure user IDs and passwords
- Manage all students across all centers
- Advanced filtering and pagination

### Tuition Center Features
- Self-registration (pending admin approval)
- Dashboard with student statistics
- Complete student management (CRUD)
- Profile management
- Secure password change
- Filter students by status, grade, section

---

## 📚 Documentation Files

1. **README.md** - Project overview and quick reference
2. **API_DOCUMENTATION.md** - Complete API reference with:
   - All 22 endpoints documented
   - Request/response examples
   - Error handling
   - Security best practices

3. **SETUP_GUIDE.md** - Step-by-step installation guide with:
   - Prerequisites
   - Database setup
   - Backend configuration
   - Testing instructions
   - Troubleshooting

---

## 🔄 Typical Workflows

### Workflow 1: Tuition Center Self-Registration
1. Center registers via `/api/auth/center/register`
2. Status: `pending` (no credentials yet)
3. Admin reviews via `/api/admin/centers?status=pending`
4. Admin approves via `/api/admin/centers/:id/approve` (creates credentials)
5. Center logs in via `/api/auth/center/login`
6. Center manages students

### Workflow 2: Admin Creates Center
1. Admin creates via `/api/admin/centers/create`
2. Status: `approved` (automatic)
3. Credentials created during creation
4. Center can login immediately

---

## 🧪 Testing Checklist

- [ ] Database created and schema loaded
- [ ] Dependencies installed (`npm install`)
- [ ] Environment configured (`.env`)
- [ ] Server starts successfully (`npm run dev`)
- [ ] Admin login works
- [ ] Can create tuition center
- [ ] Center can register
- [ ] Admin can approve center
- [ ] Center can login after approval
- [ ] Center can add students
- [ ] All CRUD operations work

---

## 📞 Support & Next Steps

### For Backend Issues:
1. Check console for errors
2. Verify database connection
3. Check `.env` configuration
4. Review API_DOCUMENTATION.md

### Frontend Development (Next):
1. Create React app
2. Implement login pages (Admin & Center)
3. Build admin dashboard
   - View/approve registrations
   - Create centers
   - View all students
4. Build center dashboard
   - View statistics
   - Manage students
   - Update profile

---

## 🎯 Pro Tips

1. **Always use Postman** - Import endpoints and save time
2. **Check API_DOCUMENTATION.md** - Every endpoint is documented with examples
3. **Use the default admin** - username: `admin`, password: `Admin@123`
4. **Enable auto-save in Postman** - Keep your test tokens
5. **Use pagination** - Don't load all records at once
6. **Validate on frontend** - Reduce server requests

---

## ✅ What's Included

✅ Complete working backend
✅ 22 REST API endpoints
✅ Database schema with sample data
✅ JWT authentication
✅ Password security
✅ Input validation
✅ Error handling
✅ Comprehensive documentation
✅ Ready for production (with proper env config)

---

**You're all set! Start the server and build something amazing! 🚀**

For detailed information, check:
- **API_DOCUMENTATION.md** - Complete API reference
- **SETUP_GUIDE.md** - Detailed setup instructions
- **README.md** - Project overview
