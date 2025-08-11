// // middleware/adminAuth.js
// const jwt = require('jsonwebtoken');
// const Admin = require('../models/Admin');

// // Admin Authentication Middleware
// const adminAuth = async (req, res, next) => {
//   try {
//     const token = req.header('Authorization')?.replace('Bearer ', '');
    
//     if (!token) {
//       return res.status(401).json({ error: 'No token, authorization denied' });
//     }

//     const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
//     // Check if it's the super admin from ENV
//     const superAdminId = process.env.SUPER_ADMIN_ID || "super_admin_001";
    
//     if (decoded.id === superAdminId) {
//       req.admin = {
//         id: superAdminId,
//         email: process.env.SUPER_ADMIN_EMAIL || "root@domain.com",
//         role: 'Super Admin',
//         permissions: {
//           dashboardAccess: true,
//           manageUsers: true,
//           manageEvents: true,
//           manageAdmins: true,
//           supportManagement: true,
//           contactManagement: true,
//         }
//       };
//       return next();
//     }

//     // Check database admin
//     const admin = await Admin.findById(decoded.id);
//     if (!admin || !admin.isActive) {
//       return res.status(401).json({ error: 'Admin not found or inactive' });
//     }

//     req.admin = {
//       id: admin._id,
//       email: admin.email,
//       role: admin.role,
//       permissions: admin.permissions
//     };
    
//     next();
//   } catch (error) {
//     console.error('Admin auth middleware error:', error);
//     res.status(401).json({ error: 'Token is not valid' });
//   }
// };

// // Permission-based middleware factory
// const requirePermission = (permission) => {
//   return (req, res, next) => {
//     if (!req.admin) {
//       return res.status(401).json({ error: 'Admin authentication required' });
//     }

//     if (!req.admin.permissions[permission]) {
//       return res.status(403).json({ 
//         error: `Insufficient permissions. Required: ${permission}` 
//       });
//     }

//     next();
//   };
// };

// // Role-based middleware factory
// const requireRole = (roles) => {
//   return (req, res, next) => {
//     if (!req.admin) {
//       return res.status(401).json({ error: 'Admin authentication required' });
//     }

//     const allowedRoles = Array.isArray(roles) ? roles : [roles];
    
//     if (!allowedRoles.includes(req.admin.role)) {
//       return res.status(403).json({ 
//         error: `Insufficient role. Required: ${allowedRoles.join(' or ')}` 
//       });
//     }

//     next();
//   };
// };

// // Super Admin only middleware
// const requireSuperAdmin = (req, res, next) => {
//   if (!req.admin) {
//     return res.status(401).json({ error: 'Admin authentication required' });
//   }

//   if (req.admin.role !== 'Super Admin') {
//     return res.status(403).json({ error: 'Super Admin access required' });
//   }

//   next();
// };

// // Audit Log Middleware (for tracking admin actions)
// const auditLog = (action) => {
//   return (req, res, next) => {
//     const originalSend = res.send;
    
//     res.send = function(data) {
//       // Log the action if successful (status 200-299)
//       if (res.statusCode >= 200 && res.statusCode < 300) {
//         console.log(`[AUDIT] ${new Date().toISOString()} - Admin: ${req.admin?.email || 'Unknown'} (${req.admin?.role || 'Unknown Role'}) - Action: ${action} - IP: ${req.ip} - Status: ${res.statusCode}`);
        
//         // Here you could save to a database audit log table
//         // AuditLog.create({
//         //   adminId: req.admin?.id,
//         //   adminEmail: req.admin?.email,
//         //   action,
//         //   ipAddress: req.ip,
//         //   userAgent: req.get('User-Agent'),
//         //   timestamp: new Date(),
//         //   status: res.statusCode,
//         //   requestBody: req.body,
//         //   requestParams: req.params
//         // });
//       }
      
//       originalSend.call(this, data);
//     };
    
//     next();
//   };
// };

// module.exports = {
//   adminAuth,
//   requirePermission,
//   requireRole,
//   requireSuperAdmin,
//   auditLog
// };




// middleware/adminAuth.js
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
// const isPrimarySuperAdmin = req.admin.username === 'super_admin_001';

// Admin Authentication Middleware
const adminAuth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ error: 'No token, authorization denied' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Only check database admins now (no more hardcoded super admin)
    const admin = await Admin.findById(decoded.id);
    if (!admin || !admin.isActive) {
      return res.status(401).json({ error: 'Admin not found or inactive' });
    }

    req.admin = {
      id: admin._id,
      email: admin.email,
      role: admin.role,
      permissions: admin.permissions,
      fullName: admin.fullName,
      username: admin.username
    };
    
    next();
  } catch (error) {
    console.error('Admin auth middleware error:', error);
    res.status(401).json({ error: 'Token is not valid' });
  }
};

// Permission-based middleware factory
const requirePermission = (permission) => {
  return (req, res, next) => {
    if (!req.admin) {
      return res.status(401).json({ error: 'Admin authentication required' });
    }

    if (!req.admin.permissions[permission]) {
      return res.status(403).json({ 
        error: `Insufficient permissions. Required: ${permission}` 
      });
    }

    next();
  };
};

// Role-based middleware factory
const requireRole = (roles) => {
  return (req, res, next) => {
    if (!req.admin) {
      return res.status(401).json({ error: 'Admin authentication required' });
    }

    const allowedRoles = Array.isArray(roles) ? roles : [roles];
    
    if (!allowedRoles.includes(req.admin.role)) {
      return res.status(403).json({ 
        error: `Insufficient role. Required: ${allowedRoles.join(' or ')}` 
      });
    }

    next();
  };
};

// Super Admin only middleware
const requireSuperAdmin = (req, res, next) => {
  if (!req.admin) {
    return res.status(401).json({ error: 'Admin authentication required' });
  }

  if (req.admin.role !== 'Super Admin') {
    return res.status(403).json({ error: 'Super Admin access required' });
  }

  next();
};

// Audit Log Middleware (for tracking admin actions)
const auditLog = (action) => {
  return (req, res, next) => {
    const originalSend = res.send;
    
    res.send = function(data) {
      // Log the action if successful (status 200-299)
      if (res.statusCode >= 200 && res.statusCode < 300) {
        console.log(`[AUDIT] ${new Date().toISOString()} - Admin: ${req.admin?.email || 'Unknown'} (${req.admin?.role || 'Unknown Role'}) - Action: ${action} - IP: ${req.ip} - Status: ${res.statusCode}`);
        
        // Here you could save to a database audit log table
        // AuditLog.create({
        //   adminId: req.admin?.id,
        //   adminEmail: req.admin?.email,
        //   action,
        //   ipAddress: req.ip,
        //   userAgent: req.get('User-Agent'),
        //   timestamp: new Date(),
        //   status: res.statusCode,
        //   requestBody: req.body,
        //   requestParams: req.params
        // });
      }
      
      originalSend.call(this, data);
    };
    
    next();
  };
};

module.exports = {
  adminAuth,
  requirePermission,
  requireRole,
  requireSuperAdmin,
  auditLog
};