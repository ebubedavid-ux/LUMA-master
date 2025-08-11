# Luma Event Management - Admin System

A secure admin system for the Luma event management platform with role-based access control, predefined admins, and hashed passwords.

## Features

### 🔐 Security
- **No Self-Registration**: Admins are predefined and cannot register themselves
- **Hashed Passwords**: All passwords are hashed using bcrypt with 12 salt rounds
- **Account Locking**: Accounts are locked after 5 failed login attempts for 2 hours
- **JWT Authentication**: Secure token-based authentication with 8-hour expiration
- **Role-Based Access Control**: Strict permission checking for all operations
- **Environment Variables**: Admin passwords stored securely in environment variables

### 👥 Admin Roles
- **Super Admin**: Full access to all features (all admins have this role)
- **Admin**: Equal access to all features (legacy role, same as super_admin)
- **Moderator**: Equal access to all features (legacy role, same as super_admin)

**Note**: All admin accounts have equal access and permissions regardless of their role designation.

### 🛡️ Permissions
All admins have full access to all permissions:
- `manage_users`: User management operations
- `manage_events`: Event management operations
- `manage_admins`: Admin account management
- `view_analytics`: Access to dashboard statistics
- `manage_categories`: Category management
- `moderate_content`: Content moderation
- `manage_settings`: System settings
- `view_logs`: Access to system logs

## Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Variables
Create a `.env` file in the root directory based on `env.example`:

```env
# Database Configuration
MONGODB_URI=your_mongodb_connection_string
URL=your_mongodb_connection_string

# JWT Configuration
JWT_SECRET=your_jwt_secret_key

# Server Configuration
PORT=3000

# Admin Passwords (CHANGE THESE for production!)
ADMIN1_PASSWORD=Admin1@2024!
ADMIN2_PASSWORD=Admin2@2024!
ADMIN3_PASSWORD=Admin3@2024!
ADMIN4_PASSWORD=Admin4@2024!
```

⚠️ **SECURITY IMPORTANT**: 
- Never commit your `.env` file to version control
- Use strong, unique passwords for production
- The `.env` file is already in `.gitignore`

### 3. Seed Admin Accounts
Run the admin seeding script to create default admin accounts:
```bash
node scripts/seedAdmins.js
```

This will create four default admin accounts (all with equal super admin access):
- **Admin One**: `admin1` / `[Set via ADMIN1_PASSWORD env var]`
- **Admin Two**: `admin2` / `[Set via ADMIN2_PASSWORD env var]`
- **Admin Three**: `admin3` / `[Set via ADMIN3_PASSWORD env var]`
- **Admin Four**: `admin4` / `[Set via ADMIN4_PASSWORD env var]`

### 4. Start the Server
```bash
npm start
# or
node app.js
```

## API Usage

### Authentication
All admin endpoints (except login) require a Bearer token in the Authorization header:

```
Authorization: Bearer <admin_jwt_token>
```

### Key Endpoints

#### Authentication
- `POST /api/admin/login` - Admin login
- `POST /api/admin/logout` - Admin logout
- `GET /api/admin/profile` - Get admin profile
- `PUT /api/admin/profile` - Update admin profile

#### Dashboard
- `GET /api/admin/dashboard` - Get dashboard statistics

#### Admin Management (All Admins Have Access)
- `GET /api/admin/admins` - Get all admins
- `POST /api/admin/admins` - Create new admin
- `PUT /api/admin/admins/:id` - Update admin
- `DELETE /api/admin/admins/:id` - Delete admin

#### User Management (All Admins Have Access)
- `GET /api/admin/users` - Get all users (with pagination/search)
- `GET /api/admin/users/:id` - Get specific user
- `PUT /api/admin/users/:id` - Update user
- `DELETE /api/admin/users/:id` - Delete user

#### Event Management (All Admins Have Access)
- `GET /api/admin/events` - Get all events (with filtering/pagination)
- `PUT /api/admin/events/:id/status` - Update event status

## Testing

### Run Admin API Tests
```bash
node scripts/testAdminAPI.js
```

This will test all admin functionality including:
- Login/logout
- Profile management
- Dashboard access
- Admin management (CRUD operations)
- User management
- Event management

### Manual Testing with cURL

#### Login
```bash
curl -X POST http://localhost:3000/api/admin/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin1","password":"YOUR_ADMIN1_PASSWORD"}'
```

#### Get Dashboard (with token)
```bash
curl -X GET http://localhost:3000/api/admin/dashboard \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## File Structure

```
├── models/
│   ├── Admin.js              # Admin model with role-based permissions
│   ├── User.js               # User model
│   └── Event.js              # Event model
├── controllers/
│   ├── adminController.js    # Admin API controllers
│   ├── authController.js     # User authentication
│   └── eventController.js    # Event management
├── middleware/
│   ├── adminMiddleware.js    # Admin authentication & authorization
│   └── authMiddleware.js     # User authentication
├── routes/
│   ├── adminRoutes.js        # Admin API routes
│   ├── authRoutes.js         # User auth routes
│   └── eventRoutes.js        # Event routes
├── scripts/
│   ├── seedAdmins.js         # Admin account seeding
│   └── testAdminAPI.js       # API testing
├── docs/
│   └── ADMIN_API.md          # Complete API documentation
├── .env                      # Environment variables (NOT in git)
├── .gitignore               # Git ignore file
├── env.example              # Example environment file
└── app.js                   # Main application file
```

## Security Best Practices

### 1. Password Requirements
- Minimum 8 characters
- At least one uppercase letter
- At least one lowercase letter
- At least one number
- At least one special character

### 2. Account Security
- Accounts are locked after 5 failed login attempts
- Lock duration: 2 hours
- Automatic unlock after lock period expires

### 3. Token Security
- JWT tokens expire after 8 hours
- Tokens include admin role and permissions
- Invalid/expired tokens are properly handled

### 4. Input Validation
- All inputs are validated before processing
- SQL injection protection through Mongoose
- XSS protection through proper data sanitization

### 5. Environment Variables
- Admin passwords stored in environment variables
- `.env` file excluded from version control
- Example file provided for reference

## Error Handling

The admin system provides comprehensive error handling:

### Authentication Errors
- `401 Unauthorized`: Invalid or missing token
- `423 Locked`: Account locked due to failed attempts

### Authorization Errors
- `403 Forbidden`: Insufficient permissions
- Clear error messages indicating required permissions

### Validation Errors
- `400 Bad Request`: Invalid input data
- Detailed validation error messages

## Monitoring & Logging

### Dashboard Statistics
- Total users count
- Total events count
- Published vs pending events
- Recent activity (last 7 days)

### Admin Activity Tracking
- Last login timestamps
- Login attempt tracking
- Account status monitoring

## Troubleshooting

### Common Issues

1. **"Admin not found" error**
   - Ensure admin accounts are seeded: `node scripts/seedAdmins.js`
   - Check MongoDB connection
   - Verify environment variables are set

2. **"Insufficient permissions" error**
   - Verify admin role and permissions
   - Check if admin account is active

3. **"Account is locked" error**
   - Wait for lock period to expire (2 hours)
   - Or reset login attempts in database

4. **"Invalid token" error**
   - Token may be expired (8-hour limit)
   - Re-authenticate to get new token

5. **"Environment variable not set" error**
   - Check that `.env` file exists
   - Verify all required environment variables are set
   - Copy from `env.example` if needed

### Database Queries

#### Check Admin Accounts
```javascript
// In MongoDB shell or Compass
db.admins.find({}, {password: 0})
```

#### Reset Locked Account
```javascript
db.admins.updateOne(
  { username: "admin" },
  { $unset: { lockUntil: 1, loginAttempts: 1 } }
)
```

## Deployment Security

### Production Checklist
- [ ] Change all admin passwords to strong, unique passwords
- [ ] Set secure JWT_SECRET
- [ ] Use HTTPS in production
- [ ] Set up proper MongoDB authentication
- [ ] Configure firewall rules
- [ ] Set up monitoring and logging
- [ ] Regular security updates

### Environment Variables for Production
```env
# Use strong, unique passwords
ADMIN1_PASSWORD=YourSecurePassword1@2024!
ADMIN2_PASSWORD=YourSecurePassword2@2024!
ADMIN3_PASSWORD=YourSecurePassword3@2024!
ADMIN4_PASSWORD=YourSecurePassword4@2024!

# Use a strong JWT secret
JWT_SECRET=your_very_long_random_jwt_secret_key_here

# Use production MongoDB URI
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/database
```

## Support

For issues or questions:
1. Check the API documentation in `docs/ADMIN_API.md`
2. Run the test script to verify functionality
3. Check server logs for detailed error messages
4. Verify MongoDB connection and admin seeding
5. Ensure environment variables are properly set

## License

This admin system is part of the Luma event management platform. 