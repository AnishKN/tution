# Tuition Center Management System - Backend

A comprehensive REST API backend for managing tuition centers, built with Node.js, Express, and MySQL.

## 🎯 Features

### Admin Features
- ✅ Secure login with JWT authentication
- ✅ View all tuition center registrations (pending, approved, rejected)
- ✅ Approve/Reject tuition center registrations
- ✅ Create tuition centers directly with auto-approval
- ✅ Generate unique user IDs and secure passwords
- ✅ Manage all tuition centers and their students
- ✅ View comprehensive student lists with filters
- ✅ Update/Delete tuition centers

### Tuition Center Features
- ✅ Self-registration with admin approval workflow
- ✅ Secure login after admin approval
- ✅ Dashboard with student statistics
- ✅ Add/Edit/Delete students
- ✅ Student management with detailed information
- ✅ Filter students by status, grade, section
- ✅ Profile management
- ✅ Change password

## 🛠️ Technology Stack

- **Backend:** Node.js, Express.js
- **Database:** MySQL
- **Authentication:** JWT (JSON Web Tokens)
- **Password Security:** bcrypt
- **Validation:** express-validator
- **Security:** helmet, express-rate-limit, CORS

## 📋 Prerequisites

- Node.js (v14 or higher)
- MySQL (v5.7 or higher)
- npm or yarn

## 🚀 Quick Start

### 1. Database Setup

```sql
CREATE DATABASE tuition_center_db;
USE tuition_center_db;
```

Run the `database_schema.sql` file:
```bash
mysql -u root -p tuition_center_db < database_schema.sql
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment

Copy `.env.example` to `.env` and update:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=tuition_center_db
JWT_SECRET=your_secret_key
PORT=5000
```

### 4. Start Server

```bash
# Development mode
npm run dev

# Production mode
npm start
```

Server will run on `http://localhost:5000`

## 📚 Documentation

- **[API Documentation](API_DOCUMENTATION.md)** - Complete API reference with examples
- **[Setup Guide](SETUP_GUIDE.md)** - Detailed installation and configuration guide
- **[Database Schema](database_schema.sql)** - MySQL database structure

## 🔑 Default Credentials

**Admin Account:**
- Username: `admin`
- Password: `Admin@123`

⚠️ **Important:** Change the default password in production!

## 📊 Database Schema

### Tables

1. **admins** - System administrators
2. **tuition_centers** - Tuition center details and credentials
3. **students** - Student records linked to centers

### Key Relationships

- One admin can approve multiple tuition centers
- One tuition center can have multiple students
- CASCADE delete: Deleting a center removes all its students

## 🔐 Security Features

- JWT-based authentication
- bcrypt password hashing (10 salt rounds)
- Password strength validation
- Rate limiting on login endpoints (5 attempts per 15 minutes)
- CORS protection
- Helmet security headers
- Input validation and sanitization
- SQL injection prevention with prepared statements

## 🌐 API Endpoints Overview

### Authentication
- `POST /api/auth/admin/login` - Admin login
- `POST /api/auth/center/login` - Center login
- `POST /api/auth/center/register` - Center self-registration

### Admin Operations
- `GET /api/admin/centers` - List all centers
- `POST /api/admin/centers/create` - Create center
- `POST /api/admin/centers/:id/approve` - Approve center
- `POST /api/admin/centers/:id/reject` - Reject center
- `GET /api/admin/students` - View all students
- `POST /api/admin/generate-userid` - Generate user ID
- `POST /api/admin/generate-password` - Generate password

### Center Operations
- `GET /api/center/dashboard` - Dashboard stats
- `POST /api/center/students` - Add student
- `GET /api/center/students` - List students
- `PUT /api/center/students/:id` - Update student
- `DELETE /api/center/students/:id` - Delete student
- `POST /api/center/change-password` - Change password

## 📦 Project Structure

```
backend/
├── config/              # Database configuration
├── controllers/         # Business logic
├── middleware/          # Auth & validation
├── routes/             # API routes
├── utils/              # Helper functions
├── app.js              # Express app setup
├── server.js           # Server entry point
└── package.json        # Dependencies
```

## 🧪 Testing

Use Postman, cURL, or any HTTP client:

```bash
# Test server
curl http://localhost:5000/

# Admin login
curl -X POST http://localhost:5000/api/auth/admin/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"Admin@123"}'
```

## 🔄 Workflow

### Tuition Center Registration Flow

1. **Self-Registration:**
   - Center fills registration form
   - Status: `pending`
   - No credentials assigned yet

2. **Admin Review:**
   - Admin reviews registration
   - Admin creates user_id and password
   - Admin approves/rejects

3. **Center Access:**
   - If approved, center receives credentials
   - Center can login and manage students

### Admin-Created Centers

1. Admin creates center directly
2. Credentials generated during creation
3. Status: `approved` (automatic)
4. Center can login immediately

## 🛡️ Error Handling

All endpoints return consistent error responses:

```json
{
  "success": false,
  "message": "Error description",
  "errors": [
    {
      "field": "email",
      "message": "Invalid email format"
    }
  ]
}
```

## 📝 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| PORT | Server port | 5000 |
| DB_HOST | MySQL host | localhost |
| DB_USER | MySQL user | root |
| DB_PASSWORD | MySQL password | - |
| DB_NAME | Database name | tuition_center_db |
| JWT_SECRET | JWT signing secret | - |
| JWT_EXPIRE | Token expiry | 24h |
| ALLOWED_ORIGINS | CORS origins | http://localhost:3000 |

## 🐛 Troubleshooting

**Database Connection Failed:**
- Check MySQL is running
- Verify credentials in `.env`
- Check database exists

**Port Already in Use:**
- Change PORT in `.env`
- Kill process using the port

**JWT Token Expired:**
- Login again for new token
- Adjust JWT_EXPIRE setting

## 📈 Future Enhancements

- [ ] Email notifications for approvals
- [ ] File upload for documents/photos
- [ ] Attendance tracking
- [ ] Fee management
- [ ] Report generation (PDF/Excel)
- [ ] Multi-language support
- [ ] SMS notifications
- [ ] Advanced analytics

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## 📄 License

This project is licensed for educational purposes.

## 👨‍💻 Author

Your Name

## 🙏 Acknowledgments

- Express.js team for the excellent framework
- MySQL team for reliable database
- All contributors and testers

---

**Happy Coding! 🚀**

For detailed API documentation, see [API_DOCUMENTATION.md](API_DOCUMENTATION.md)
