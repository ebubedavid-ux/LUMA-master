# Luma Event Management - Admin API Documentation

Complete API documentation for the Luma admin system with role-based access control and secure authentication.

## Overview

The admin API provides secure access to manage users, events, and system administration. All endpoints (except login) require authentication via JWT tokens.

### Security Features
- **Environment Variables**: Admin passwords stored securely in environment variables
- **JWT Authentication**: 8-hour token expiration
- **Account Locking**: 5 failed attempts = 2-hour lock
- **Role-Based Access**: All admins have equal super admin access
- **Input Validation**: Comprehensive validation on all endpoints

## Authentication

### Login
**POST** `/api/admin/login`

Authenticate an admin user and receive a JWT token.

**Request Body:**
```json
{
  "username": "admin1",
  "password": "YOUR_ADMIN1_PASSWORD"
}
```

**Response:**
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "admin": {
    "id": "admin_id",
    "username": "admin1",
    "email": "admin1@luma.com",
    "fullName": "Administrator One",
    "role": "super_admin",
    "permissions": [
      "manage_users",
      "manage_events",
      "manage_admins",
      "view_analytics",
      "manage_categories",
      "moderate_content",
      "manage_settings",
      "view_logs"
    ]
  }
}
```

**Error Responses:**
- `400` - Invalid credentials
- `423` - Account locked
- `500` - Server error

### Logout
**POST** `/api/admin/logout`

Logout and invalidate the current session.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "message": "Logout successful"
}
```

## Profile Management

### Get Profile
**GET** `/api/admin/profile`

Get the current admin's profile information.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "message": "Profile retrieved successfully",
  "admin": {
    "id": "admin_id",
    "username": "admin1",
    "email": "admin1@luma.com",
    "fullName": "Administrator One",
    "role": "super_admin",
    "permissions": [...],
    "lastLogin": "2024-01-15T10:30:00.000Z",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

### Update Profile
**PUT** `/api/admin/profile`

Update the current admin's profile information.

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "fullName": "Updated Name",
  "email": "newemail@luma.com"
}
```

**Response:**
```json
{
  "message": "Profile updated successfully",
  "admin": {
    "id": "admin_id",
    "username": "admin1",
    "email": "newemail@luma.com",
    "fullName": "Updated Name",
    "role": "super_admin",
    "permissions": [...]
  }
}
```

## Dashboard

### Get Dashboard Statistics
**GET** `/api/admin/dashboard`

Get system-wide statistics and analytics.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "message": "Dashboard stats retrieved successfully",
  "stats": {
    "totalUsers": 1250,
    "totalEvents": 89,
    "publishedEvents": 67,
    "pendingEvents": 22,
    "totalAdmins": 4,
    "recentActivity": {
      "newUsers": 15,
      "newEvents": 8,
      "loginAttempts": 23
    }
  }
}
```

## Admin Management

### Get All Admins
**GET** `/api/admin/admins`

Get a list of all admin accounts.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "message": "Admins retrieved successfully",
  "admins": [
    {
      "id": "admin_id",
      "username": "admin1",
      "email": "admin1@luma.com",
      "fullName": "Administrator One",
      "role": "super_admin",
      "permissions": [...],
      "lastLogin": "2024-01-15T10:30:00.000Z",
      "isActive": true,
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

### Create Admin
**POST** `/api/admin/admins`

Create a new admin account.

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "username": "newadmin",
  "email": "newadmin@luma.com",
  "password": "SecurePassword@2024!",
  "fullName": "New Administrator",
  "role": "super_admin",
  "permissions": [
    "manage_users",
    "manage_events",
    "manage_admins",
    "view_analytics",
    "manage_categories",
    "moderate_content",
    "manage_settings",
    "view_logs"
  ]
}
```

**Response:**
```json
{
  "message": "Admin created successfully",
  "admin": {
    "id": "new_admin_id",
    "username": "newadmin",
    "email": "newadmin@luma.com",
    "fullName": "New Administrator",
    "role": "super_admin",
    "permissions": [...],
    "isActive": true,
    "createdAt": "2024-01-15T10:30:00.000Z"
  }
}
```

### Update Admin
**PUT** `/api/admin/admins/:id`

Update an existing admin account.

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "fullName": "Updated Administrator",
  "email": "updated@luma.com",
  "role": "super_admin",
  "permissions": [...]
}
```

**Response:**
```json
{
  "message": "Admin updated successfully",
  "admin": {
    "id": "admin_id",
    "username": "admin1",
    "email": "updated@luma.com",
    "fullName": "Updated Administrator",
    "role": "super_admin",
    "permissions": [...]
  }
}
```

### Delete Admin
**DELETE** `/api/admin/admins/:id`

Delete an admin account.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "message": "Admin deleted successfully"
}
```

## User Management

### Get All Users
**GET** `/api/admin/users`

Get a paginated list of all users with optional search and filtering.

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `page` (number, default: 1) - Page number
- `limit` (number, default: 10) - Items per page
- `search` (string) - Search by name or email
- `status` (string) - Filter by status (active, inactive)

**Response:**
```json
{
  "message": "Users retrieved successfully",
  "users": [
    {
      "id": "user_id",
      "firstName": "John",
      "lastName": "Doe",
      "email": "john@example.com",
      "phone": "+1234567890",
      "isActive": true,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "lastLogin": "2024-01-15T10:30:00.000Z"
    }
  ],
  "totalPages": 5,
  "currentPage": 1,
  "totalUsers": 1250
}
```

### Get User by ID
**GET** `/api/admin/users/:id`

Get detailed information about a specific user.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "message": "User retrieved successfully",
  "user": {
    "id": "user_id",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "phone": "+1234567890",
    "isActive": true,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "lastLogin": "2024-01-15T10:30:00.000Z",
    "events": [
      {
        "id": "event_id",
        "title": "Sample Event",
        "status": "published"
      }
    ]
  }
}
```

### Update User
**PUT** `/api/admin/users/:id`

Update a user's information.

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "firstName": "Updated",
  "lastName": "Name",
  "email": "updated@example.com",
  "phone": "+1234567890",
  "isActive": true
}
```

**Response:**
```json
{
  "message": "User updated successfully",
  "user": {
    "id": "user_id",
    "firstName": "Updated",
    "lastName": "Name",
    "email": "updated@example.com",
    "phone": "+1234567890",
    "isActive": true
  }
}
```

### Delete User
**DELETE** `/api/admin/users/:id`

Delete a user account.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "message": "User deleted successfully"
}
```

## Event Management

### Get All Events
**GET** `/api/admin/events`

Get a paginated list of all events with optional filtering.

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `page` (number, default: 1) - Page number
- `limit` (number, default: 10) - Items per page
- `search` (string) - Search by title or description
- `status` (string) - Filter by status (published, pending, draft)
- `category` (string) - Filter by category
- `organizer` (string) - Filter by organizer ID

**Response:**
```json
{
  "message": "Events retrieved successfully",
  "events": [
    {
      "id": "event_id",
      "title": "Sample Event",
      "description": "Event description",
      "category": "Technology",
      "status": "published",
      "organizer": {
        "id": "user_id",
        "firstName": "John",
        "lastName": "Doe"
      },
      "schedule": {
        "startDate": "2024-02-15T10:00:00.000Z",
        "endDate": "2024-02-15T18:00:00.000Z"
      },
      "location": {
        "city": "New York",
        "venue": "Conference Center"
      },
      "stats": {
        "views": 150,
        "interested": 25
      },
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "totalPages": 3,
  "currentPage": 1,
  "totalEvents": 89
}
```

### Update Event Status
**PUT** `/api/admin/events/:id/status`

Update an event's status (publish, unpublish, etc.).

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "status": "published"
}
```

**Response:**
```json
{
  "message": "Event status updated successfully",
  "event": {
    "id": "event_id",
    "title": "Sample Event",
    "status": "published"
  }
}
```

## Error Handling

### Standard Error Response Format
```json
{
  "message": "Error description",
  "error": "Detailed error information (optional)"
}
```

### Common HTTP Status Codes
- `200` - Success
- `201` - Created
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (invalid/missing token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `423` - Locked (account locked)
- `500` - Internal Server Error

### Validation Errors
```json
{
  "message": "Validation failed",
  "errors": [
    {
      "field": "email",
      "message": "Email is required"
    },
    {
      "field": "password",
      "message": "Password must be at least 8 characters"
    }
  ]
}
```

## Environment Variables

### Required Environment Variables
```env
# Database
MONGODB_URI=your_mongodb_connection_string
URL=your_mongodb_connection_string

# JWT
JWT_SECRET=your_jwt_secret_key

# Server
PORT=3000

# Admin Passwords (CHANGE THESE for production!)
ADMIN1_PASSWORD=Admin1@2024!
ADMIN2_PASSWORD=Admin2@2024!
ADMIN3_PASSWORD=Admin3@2024!
ADMIN4_PASSWORD=Admin4@2024!
```

### Security Notes
- Never commit `.env` file to version control
- Use strong, unique passwords for production
- The `.env` file is already in `.gitignore`
- Copy `env.example` to `.env` and update values

## Testing

### Run Automated Tests
```bash
node scripts/testAdminAPI.js
```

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

#### Create Admin
```bash
curl -X POST http://localhost:3000/api/admin/admins \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "username": "newadmin",
    "email": "newadmin@luma.com",
    "password": "SecurePassword@2024!",
    "fullName": "New Administrator",
    "role": "super_admin"
  }'
```

## Rate Limiting

Currently, the admin API implements account-level rate limiting:
- 5 failed login attempts per account
- 2-hour lock period after exceeding limit
- Automatic unlock after lock period expires

## Security Considerations

### Password Requirements
- Minimum 8 characters
- At least one uppercase letter
- At least one lowercase letter
- At least one number
- At least one special character

### Token Security
- JWT tokens expire after 8 hours
- Tokens include admin role and permissions
- Invalid/expired tokens return 401 Unauthorized

### Input Validation
- All inputs validated before processing
- SQL injection protection through Mongoose
- XSS protection through proper sanitization

### Access Control
- All admins have equal super admin access
- Permission checking on all endpoints
- Role-based route protection

## Deployment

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
1. Check server logs for detailed error messages
2. Verify MongoDB connection and admin seeding
3. Ensure environment variables are properly set
4. Run the test script to verify functionality
5. Check the main README for setup instructions 