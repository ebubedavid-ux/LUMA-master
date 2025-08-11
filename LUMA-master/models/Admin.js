// models/Admin.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const adminSchema = new mongoose.Schema({
  username: {
    type: String,
    required: [true, 'Username is required'],
    unique: true,
    trim: true,
    minlength: [3, 'Username must be at least 3 characters long'],
    maxlength: [30, 'Username must not exceed 30 characters'],
    match: [/^[a-zA-Z0-9_-]+$/, 'Username can only contain letters, numbers, underscores, and hyphens']
  },
  
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please provide a valid email address']
  },
  
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [8, 'Password must be at least 8 characters long'],
    select: false // Don't include password in queries by default
  },
  
  fullName: {
    type: String,
    required: [true, 'Full name is required'],
    trim: true,
    minlength: [2, 'Full name must be at least 2 characters long'],
    maxlength: [100, 'Full name must not exceed 100 characters']
  },
  
  role: {
    type: String,
    required: [true, 'Role is required'],
    enum: {
      values: ['Super Admin', 'Admin', 'User Manager', 'Event Manager', 'Support Manager', 'Contact Manager'],
      message: 'Invalid role specified'
    },
    default: 'Admin'
  },
  
  permissions: {
    dashboardAccess: {
      type: Boolean,
      default: true
    },
    manageUsers: {
      type: Boolean,
      default: false
    },
    manageEvents: {
      type: Boolean,
      default: false
    },
    manageAdmins: {
      type: Boolean,
      default: false
    },
    supportManagement: {
      type: Boolean,
      default: false
    },
    contactManagement: {
      type: Boolean,
      default: false
    }
  },
  
  isActive: {
    type: Boolean,
    default: true
  },
  
  lastLogin: {
    type: Date,
    default: null
  },
  
  createdBy: {
  type: mongoose.Schema.Types.ObjectId, // Keep as ObjectId, not String
  ref: 'Admin',
  default: null
},
  
  createdAt: {
    type: Date,
    default: Date.now
  },
  
  updatedAt: {
    type: Date,
    default: Date.now
  },
  
  // For soft delete functionality
  deletedAt: {
    type: Date,
    default: null
  },
  
  deletedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Admin',
    default: null
  }
}, {
  timestamps: true,
  toJSON: {
    transform: function(doc, ret) {
      delete ret.password;
      return ret;
    }
  }
});

// Index for performance
// adminSchema.index({ email: 1 });
// adminSchema.index({ username: 1 });
adminSchema.index({ role: 1 });
adminSchema.index({ isActive: 1 });
adminSchema.index({ createdAt: -1 });

// Pre-save middleware to hash password
adminSchema.pre('save', async function(next) {
  // Only hash the password if it has been modified (or is new)
  if (!this.isModified('password')) return next();
  
  try {
    // Hash password with cost of 12
    const saltRounds = 12;
    this.password = await bcrypt.hash(this.password, saltRounds);
    next();
  } catch (error) {
    next(error);
  }
});

// Pre-save middleware to update timestamps
adminSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// Pre-remove middleware to prevent deletion of primary super admin
adminSchema.pre('remove', function(next) {
  if (this.username === 'Super_Admin_001') {
    throw new Error('Cannot delete primary super admin');
  }
  next();
});

// Instance method to check password
adminSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Instance method to get permissions based on role
adminSchema.methods.getDefaultPermissions = function() {
  const basePermissions = { dashboardAccess: true };
  
  switch (this.role) {
    case 'Super Admin':
      return {
        ...basePermissions,
        manageUsers: true,
        manageEvents: true,
        manageAdmins: true,
        supportManagement: true,
        contactManagement: true,
      };
    case 'User Manager':
      return { ...basePermissions, manageUsers: true };
    case 'Event Manager':
      return { ...basePermissions, manageEvents: true };
    case 'Support Manager':
      return { ...basePermissions, supportManagement: true };
    case 'Contact Manager':
      return { ...basePermissions, contactManagement: true };
    default:
      return basePermissions;
  }
};

// Pre-save middleware to set default permissions based on role
adminSchema.pre('save', function(next) {
  if (this.isModified('role') || this.isNew) {
    const defaultPermissions = this.getDefaultPermissions();
    
    // Only set default permissions if permissions are not explicitly provided
    if (!this.permissions || Object.keys(this.permissions).length === 0) {
      this.permissions = defaultPermissions;
    }
  }
  next();
});

// Static method to find active admins
adminSchema.statics.findActive = function() {
  return this.find({ isActive: true, deletedAt: null });
};

// Static method to find by role
adminSchema.statics.findByRole = function(role) {
  return this.find({ role, isActive: true, deletedAt: null });
};

// Instance method for safe JSON representation
adminSchema.methods.toSafeObject = function() {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

// Virtual for full admin info
adminSchema.virtual('adminInfo').get(function() {
  return {
    id: this._id,
    username: this.username,
    email: this.email,
    fullName: this.fullName,
    role: this.role,
    permissions: this.permissions,
    isActive: this.isActive,
    lastLogin: this.lastLogin,
    createdAt: this.createdAt
  };
});

module.exports = mongoose.model('Admin', adminSchema);