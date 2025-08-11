const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const path = require('path');
const cors = require('cors');
require('dotenv').config();

// console.log('Super Admin ENV:', {
//   email: process.env.SUPER_ADMIN_EMAIL,
//   password: process.env.SUPER_ADMIN_PASSWORD 
// });

// Direct MongoDB query
// db.admins.findOne({ email: "root@domain.com" })

// Import your routes
const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const eventRoutes = require('./routes/eventRoutes');
const interestRoutes = require('./routes/interestRoutes');
const contactRoutes = require('./routes/contactRoutes');
const paymentRoutes = require('./routes/payment.routes');

const app = express();

const corsOptions = {
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000'], // Your frontend URLs
  credentials: true, // Allow credentials
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

// Middleware
app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from uploads directory
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api', authRoutes);
app.use('/api', eventRoutes);
app.use('/api/interest', interestRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/admin', adminRoutes);
// ... other routes

// Super Admin Setup Function
const ensureSuperAdmin = async () => {
  try {
    const Admin = require('./models/Admin');
    const bcrypt = require('bcryptjs');
    
    console.log('🔍 Checking for super admin...');
    
    // Check if super admin already exists
    const existingSuperAdmin = await Admin.findOne({ 
      $or: [
        { username: process.env.SUPER_ADMIN_USERNAME },
        { email: process.env.SUPER_ADMIN_EMAIL },
        { role: process.env.SUPER_ADMIN_ROLE },
      ]
    });

    if (!existingSuperAdmin) {
      console.log('🔧 Creating super admin in database...');
      
      const hashedPassword = await bcrypt.hash(
        process.env.SUPER_ADMIN_PASSWORD || 'SuperAdmin123!', 
        12
      );
      
      const superAdmin = new Admin({
        username: process.env.SUPER_ADMIN_USERNAME,
        email: process.env.SUPER_ADMIN_EMAIL,
        password: hashedPassword,
        fullName: process.env.SUPER_ADMIN_FULLNAME,
        role: 'Super Admin',
        permissions: {
          dashboardAccess: true,
          manageUsers: true,
          manageEvents: true,
          manageAdmins: true,
          supportManagement: true,
          contactManagement: true
        },
        isActive: true,
        createdBy: null,
        lastLogin: null,
        createdAt: new Date()
      });

      await superAdmin.save();
      console.log('✅ Super admin created successfully');
      console.log('📧 Email:', superAdmin.email);
      console.log('🔑 Use password from ENV file');
    } else {
      console.log('✅ Super admin already exists:', existingSuperAdmin.email);
      
      // Optionally update password to match ENV
      const isPasswordValid = await bcrypt.compare(
        process.env.SUPER_ADMIN_PASSWORD || 'SuperAdmin123!', 
        existingSuperAdmin.password
      );
      
      if (!isPasswordValid) {
        console.log('🔄 Updating super admin password...');
        const newHashedPassword = await bcrypt.hash(
          process.env.SUPER_ADMIN_PASSWORD || 'SuperAdmin123!', 
          12
        );
        await Admin.findByIdAndUpdate(existingSuperAdmin._id, {
          password: newHashedPassword
        });
        console.log('✅ Super admin password updated');
      }
    }
  } catch (error) {
    // console.error('❌ Error ensuring super admin exists:', error);
  }
};

// Temporary password reset - remove after use
// Admin.findOneAndUpdate(
//   { email: 'root@domain.com' },
//   { $set: { password: await bcrypt.hash('Admin001!', 12) } },
//   () => console.log('✅ Password reset done!')
// );

// Database connection and server startup
const startServer = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.URL, {
      // useNewUrlParser: true,
      // useUnifiedTopology: true,
    });
    console.log('📊 Connected to MongoDB');

    // Ensure super admin exists
    await ensureSuperAdmin();

    // Start server
    const PORT = process.env.PORT || 3001;
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`🔗 API: http://localhost:${PORT}/api`);
      console.log(`👑 Admin Login: http://localhost:3000/admin-login`);
      console.log(`🔐 Gateway Access: Use ${process.env.GATEWAY_EMAIL || 'admin@admin.com'} in regular login`);
    });

  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

// Handle graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down server...');
  await mongoose.connection.close();
  console.log('📊 MongoDB connection closed');
  process.exit(0);
});

// Start the server
startServer();

module.exports = app;
