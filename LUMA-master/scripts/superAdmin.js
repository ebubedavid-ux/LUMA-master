// // // utils/ensureSuperAdmin.js
// // const Admin = require('../models/Admin'); // adjust path
// // const bcrypt = require('bcrypt');

// // const superAdmin = async () => {
// //   try {
// //     // Check if super admin already exists
// //     const existingSuperAdmin = await Admin.findOne({ 
// //       $or: [
// //         { username: 'super_admin_001' },
// //         { email: process.env.SUPER_ADMIN_EMAIL }
// //       ]
// //     });

// //     if (!existingSuperAdmin) {
// //       const hashedPassword = await bcrypt.hash(process.env.SUPER_ADMIN_PASSWORD, 10);
      
// //       const superAdmin = new Admin({
// //         username: 'super_admin_001',
// //         email: process.env.SUPER_ADMIN_EMAIL,
// //         password: hashedPassword,
// //         fullName: 'Super Administrator',
// //         role: 'Super Admin',
// //         permissions: {
// //           dashboardAccess: true,
// //           manageUsers: true,
// //           manageEvents: true,
// //           manageAdmins: true,
// //           supportManagement: true,
// //           contactManagement: true
// //         },
// //         createdBy: null // or omit this field for the super admin
// //       });

// //       await superAdmin.save();
// //       console.log('✅ Super admin created in database');
// //       return superAdmin;
// //     }
    
// //     return existingSuperAdmin;
// //   } catch (error) {
// //     console.error('❌ Error ensuring super admin exists:', error);
// //     throw error;
// //   }
// // };

// // module.exports = superAdmin;


// const Admin = require('../models/Admin'); // Adjust path as needed
// const bcrypt = require('bcrypt');

// const ensureSuperAdmin = async () => {
//   try {
//     // Check if super admin already exists
//     const existingSuperAdmin = await Admin.findOne({ 
//       $or: [
//         { username: 'super_admin_001' },
//         { email: process.env.SUPER_ADMIN_EMAIL }
//       ]
//     });

//     if (!existingSuperAdmin) {
//       console.log('🔧 Creating super admin in database...');
      
//       const hashedPassword = await bcrypt.hash(process.env.SUPER_ADMIN_PASSWORD, 10);
      
//       const superAdmin = new Admin({
//         username: 'super_admin_001',
//         email: process.env.SUPER_ADMIN_EMAIL,
//         password: hashedPassword,
//         fullName: 'Super Administrator',
//         role: 'Super Admin',
//         permissions: {
//           dashboardAccess: true,
//           manageUsers: true,
//           manageEvents: true,
//           manageAdmins: true,
//           supportManagement: true,
//           contactManagement: true
//         },
//         isActive: true,
//         createdBy: null, // Super admin created by system
//         lastLogin: null,
//         createdAt: new Date()
//       });

//       await superAdmin.save();
//       console.log('✅ Super admin created successfully');
//       return superAdmin;
//     } else {
//       console.log('✅ Super admin already exists');
//       return existingSuperAdmin;
//     }
//   } catch (error) {
//     console.error('❌ Error ensuring super admin exists:', error);
//     throw error;
//   }
// };  

// module.exports = ensureSuperAdmin;



// const Admin = require('../models/Admin'); // Adjust path as needed
// const bcrypt = require('bcryptjs'); // Make sure it's bcryptjs, not bcrypt

// const ensureSuperAdmin = async () => {
//   try {
//     console.log('🔍 Checking for super admin...');
    
//     // Check if super admin already exists
//     const existingSuperAdmin = await Admin.findOne({ 
//       $or: [
//         { username: 'super_admin_001' },
//         { email: process.env.SUPER_ADMIN_EMAIL }
//       ]
//     });

//     if (!existingSuperAdmin) {
//       console.log('🔧 Creating super admin in database...');
      
//       // Make sure we hash with bcryptjs and salt rounds 10 (same as login)
//       const hashedPassword = await bcrypt.hash(process.env.SUPER_ADMIN_PASSWORD, 12);
//       console.log('🔐 Password hashed successfully');
      
//       const superAdmin = new Admin({
//         username: 'super_admin_001',
//         email: process.env.SUPER_ADMIN_EMAIL,
//         password: hashedPassword,
//         fullName: 'Super Administrator',
//         role: 'Super Admin',
//         permissions: {
//           dashboardAccess: true,
//           manageUsers: true,
//           manageEvents: true,
//           manageAdmins: true,
//           supportManagement: true,
//           contactManagement: true
//         },
//         isActive: true,
//         createdBy: null, // Super admin created by system
//         lastLogin: null,
//         createdAt: new Date()
//       });

//       await superAdmin.save();
//       console.log('✅ Super admin created successfully');
//       console.log('📧 Email:', process.env.SUPER_ADMIN_EMAIL);
//       console.log('🔑 Use the password from your ENV file');
//       return superAdmin;
//     } else {
//       console.log('✅ Super admin already exists');
//       console.log('📧 Email:', existingSuperAdmin.email);
      
//       // Verify password hash is correct
//       const isPasswordValid = await bcrypt.compare(
//         process.env.SUPER_ADMIN_PASSWORD, 
//         existingSuperAdmin.password
//       );
      
//       if (!isPasswordValid) {
//         console.log('⚠️  Password mismatch detected! Fixing...');
//         const newHashedPassword = await bcrypt.hash(process.env.SUPER_ADMIN_PASSWORD, 12);
//         await Admin.findByIdAndUpdate(existingSuperAdmin._id, {
//           password: newHashedPassword
//         });
//         console.log('✅ Password synchronized with ENV file');
//       }
      
//       return existingSuperAdmin;
//     }
//   } catch (error) {
//     console.error('❌ Error ensuring super admin exists:', error);
//     throw error;
//   }
// };

// module.exports = ensureSuperAdmin;



// // scripts/createSuperAdmin.js
// const mongoose = require('mongoose');
// const bcrypt = require('bcryptjs');
// const Admin = require('../models/Admin');
// require('dotenv').config();

// const createSuperAdmin = async () => {
//   try {
//     // Connect to MongoDB
//     await mongoose.connect(process.env.URL, {
//       // useNewUrlParser: true,
//       // useUnifiedTopology: true,
//     });
//     console.log('📊 Connected to MongoDB');

//     // Check if super admin already exists
//     const existingSuperAdmin = await Admin.findOne({ 
//       $or: [
//         { username: 'super_admin_001' },
//         { email: process.env.SUPER_ADMIN_EMAIL },
//         { role: 'Super Admin' }
//       ]
//     });

//     if (existingSuperAdmin) {
//       console.log('⚠️  Super admin already exists:');
//       console.log('📧 Email:', existingSuperAdmin.email);
//       console.log('👤 Username:', existingSuperAdmin.username);
//       console.log('🔄 Updating password to match ENV...');
      
//       // Update password to ensure it matches ENV
//       const hashedPassword = await bcrypt.hash(
//         process.env.SUPER_ADMIN_PASSWORD, 
//         12
//       );
      
//       await Admin.findByIdAndUpdate(existingSuperAdmin._id, {
//         password: hashedPassword,
//         email: process.env.SUPER_ADMIN_EMAIL,
//         fullName: process.env.SUPER_ADMIN_FULLNAME,
//         isActive: true,
//         permissions: {
//           dashboardAccess: true,
//           manageUsers: true,
//           manageEvents: true,
//           manageAdmins: true,
//           supportManagement: true,
//           contactManagement: true
//         }
//       });
      
//       console.log('✅ Super admin updated successfully');
//       return;
//     }

//     console.log('🔧 Creating new super admin...');
    
//     // Hash the password
//     const hashedPassword = await bcrypt.hash(
//       process.env.SUPER_ADMIN_PASSWORD, 
//       12
//     );
    
//     // Create super admin
//     const superAdmin = new Admin({
//       username: process.env.SUPER_ADMIN_USERNAME,
//       email: process.env.SUPER_ADMIN_EMAIL,
//       password: hashedPassword,
//       fullName: process.env.SUPER_ADMIN_FULLNAME,
//       role: 'Super Admin',
//       permissions: {
//         dashboardAccess: true,
//         manageUsers: true,
//         manageEvents: true,
//         manageAdmins: true,
//         supportManagement: true,
//         contactManagement: true
//       },
//       isActive: true,
//       createdBy: null, // System created
//       lastLogin: null,
//       createdAt: new Date()
//     });

//     await superAdmin.save();
    
//     console.log('✅ Super admin created successfully!');
//     console.log('📧 Email:', superAdmin.email);
//     console.log('👤 Username:', superAdmin.username);
//     console.log('🔑 Password: Use the one from your ENV file');
//     console.log('🎯 Role:', superAdmin.role);
    
//   } catch (error) {
//     console.error('❌ Error creating super admin:', error);
//   } finally {
//     await mongoose.disconnect();
//     console.log('📊 Disconnected from MongoDB');
//     process.exit(0);
//   }
// };

// // Run the script re_jcnkEqxQ_Lfhs85sxE96LmYx5mxdnRgTR
// createSuperAdmin();




// scripts/createSuperAdmin.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Admin = require('../models/Admin');
require('dotenv').config();

const createSuperAdmin = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.URL);
    console.log('📊 Connected to MongoDB');

    // Check if super admin already exists
    const existingSuperAdmin = await Admin.findOne({ 
      $or: [
        { username: process.env.SUPER_ADMIN_USERNAME },
        { email: process.env.SUPER_ADMIN_EMAIL },
        { role: 'Super Admin' }
      ]
    });

    if (existingSuperAdmin) {
      console.log('⚠️  Super admin already exists:');
      console.log('📧 Email:', existingSuperAdmin.email);
      console.log('👤 Username:', existingSuperAdmin.username);
      console.log('🔄 Updating password to match ENV...');
      
      // Update password to ensure it matches ENV
      const hashedPassword = await bcrypt.hash(process.env.SUPER_ADMIN_PASSWORD, 12);
      
      await Admin.findByIdAndUpdate(existingSuperAdmin._id, {
        password: hashedPassword,
        email: process.env.SUPER_ADMIN_EMAIL,
        fullName: process.env.SUPER_ADMIN_FULLNAME,
        isActive: true,
        permissions: {
          dashboardAccess: true,
          manageUsers: true,
          manageEvents: true,
          manageAdmins: true,
          supportManagement: true,
          contactManagement: true
        }
      });
      
      console.log('✅ Super admin updated successfully');
      return;
    }

    console.log('🔧 Creating new super admin...');
    
    // Hash the password
    const hashedPassword = await bcrypt.hash(process.env.SUPER_ADMIN_PASSWORD, 12);
    
    // Create super admin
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
      createdBy: null, // System created
      lastLogin: null,
      createdAt: new Date()
    });

    await superAdmin.save();
    
    console.log('✅ Super admin created successfully!');
    console.log('📧 Email:', superAdmin.email);
    console.log('👤 Username:', superAdmin.username);
    console.log('🔑 Password: Use the one from your ENV file');
    console.log('🎯 Role:', superAdmin.role);
    
  } catch (error) {
    console.error('❌ Error creating super admin:', error);
  } finally {
    await mongoose.disconnect();
    console.log('📊 Disconnected from MongoDB');
    process.exit(0);
  }
};

// Run the script
createSuperAdmin();