// scripts/seedDatabase.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Import models
const Admin = require('../models/Admin');
const User = require('../models/User');
const Event = require('../models/Event');

// Database connection
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.URL, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ MongoDB connected successfully');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  }
};

// Seed Admins
const seedAdmins = async () => {
  try {
    console.log('🌱 Seeding admins...');
    
    // Clear existing admins (except hardcoded super admin)
    await Admin.deleteMany({});

    const admins = [
      {
        username: 'user_manager',
        email: 'usermanager@luma.com',
        password: await bcrypt.hash('UserManager123!', 12),
        fullName: 'User Manager',
        role: 'User Manager',
        permissions: {
          dashboardAccess: true,
          manageUsers: true,
          manageEvents: false,
          manageAdmins: false,
          supportManagement: false,
          contactManagement: false,
        },
        isActive: true,
        createdAt: new Date('2023-02-01'),
      },
      {
        username: 'event_manager',
        email: 'eventmanager@luma.com',
        password: await bcrypt.hash('EventManager123!', 12),
        fullName: 'Event Manager',
        role: 'Event Manager',
        permissions: {
          dashboardAccess: true,
          manageUsers: false,
          manageEvents: true,
          manageAdmins: false,
          supportManagement: false,
          contactManagement: false,
        },
        isActive: true,
        createdAt: new Date('2023-03-01'),
      },
      {
        username: 'support_manager',
        email: 'supportmanager@luma.com',
        password: await bcrypt.hash('SupportManager123!', 12),
        fullName: 'Support Manager',
        role: 'Support Manager',
        permissions: {
          dashboardAccess: true,
          manageUsers: false,
          manageEvents: false,
          manageAdmins: false,
          supportManagement: true,
          contactManagement: false,
        },
        isActive: true,
        createdAt: new Date('2023-04-01'),
      },
      {
        username: 'contact_manager',
        email: 'contactmanager@luma.com',
        password: await bcrypt.hash('ContactManager123!', 12),
        fullName: 'Contact Manager',
        role: 'Contact Manager',
        permissions: {
          dashboardAccess: true,
          manageUsers: false,
          manageEvents: false,
          manageAdmins: false,
          supportManagement: false,
          contactManagement: true,
        },
        isActive: true,
        createdAt: new Date('2023-05-01'),
      },
      {
        username: 'full_admin',
        email: 'fulladmin@luma.com',
        password: await bcrypt.hash('FullAdmin123!', 12),
        fullName: 'Full Administrator',
        role: 'Super Admin',
        permissions: {
          dashboardAccess: true,
          manageUsers: true,
          manageEvents: true,
          manageAdmins: true,
          supportManagement: true,
          contactManagement: true,
        },
        isActive: true,
        createdAt: new Date('2023-06-01'),
      },
    ];

    await Admin.insertMany(admins);
    console.log('✅ Admins seeded successfully');
    
    // Log admin credentials
    console.log('\n📋 Admin Credentials:');
    console.log('==========================================');
    console.log('🔑 Hardcoded Super Admin:');
    console.log('    Email: root@domain.com');
    console.log('    Password: root_password!');
    console.log('   Role: Super Admin (Cannot be deleted)');
    console.log('');
    admins.forEach(admin => {
      console.log(`🔑 ${admin.role}:`);
      console.log(`   Email: ${admin.email}`);
      console.log(`   Password: ${admin.role.replace(' ', '')}123!`);
      console.log(`   Role: ${admin.role}`);
      console.log('');
    });
    console.log('==========================================\n');
    
  } catch (error) {
    console.error('❌ Error seeding admins:', error);
  }
};

// Seed Users
const seedUsers = async () => {
  try {
    console.log('🌱 Seeding users...');
    
    // Clear existing users
    await User.deleteMany({});

    const users = [
      {
        fullName: 'John Doe',
        email: 'john.doe@example.com',
        password: await bcrypt.hash('password123', 12),
        country: 'USA',
        city: 'New York',
        isActive: true,
        createdAt: new Date('2023-01-15'),
      },
      {
        fullName: 'Jane Smith',
        email: 'jane.smith@example.com',
        password: await bcrypt.hash('password123', 12),
        country: 'Canada',
        city: 'Toronto',
        isActive: true,
        createdAt: new Date('2023-02-20'),
      },
      {
        fullName: 'Peter Jones',
        email: 'peter.jones@example.com',
        password: await bcrypt.hash('password123', 12),
        country: 'UK',
        city: 'London',
        isActive: true,
        createdAt: new Date('2023-03-10'),
      },
      {
        fullName: 'Alice Brown',
        email: 'alice.brown@example.com',
        password: await bcrypt.hash('password123', 12),
        country: 'Australia',
        city: 'Sydney',
        isActive: false,
        createdAt: new Date('2023-04-05'),
      },
      {
        fullName: 'Mike Wilson',
        email: 'mike.wilson@example.com',
        password: await bcrypt.hash('password123', 12),
        country: 'USA',
        city: 'Los Angeles',
        isActive: true,
        createdAt: new Date('2023-05-12'),
      },
    ];

    await User.insertMany(users);
    console.log('✅ Users seeded successfully');
    
  } catch (error) {
    console.error('❌ Error seeding users:', error);
  }
};

// Seed Events
const seedEvents = async () => {
  try {
    console.log('🌱 Seeding events...');
    
    // Clear existing events
    await Event.deleteMany({});

    // Get some users to be organizers
    const users = await User.find().limit(3);
    
    const events = [
      {
        title: 'Tech Conference 2024',
        description: 'Annual technology conference featuring the latest in AI, blockchain, and web development.',
        category: 'Technology',
        organizer: users[0]._id,
        location: 'Online',
        startDate: new Date('2024-03-15T09:00:00Z'),
        endDate: new Date('2024-03-15T17:00:00Z'),
        status: 'published',
        maxAttendees: 500,
        currentAttendees: 234,
        createdAt: new Date('2023-10-26'),
      },
      {
        title: 'Marketing Summit',
        description: 'Learn the latest marketing strategies and network with industry professionals.',
        category: 'Business',
        organizer: users[1]._id,
        location: 'New York Convention Center',
        startDate: new Date('2024-04-20T10:00:00Z'),
        endDate: new Date('2024-04-20T18:00:00Z'),
        status: 'draft',
        maxAttendees: 300,
        currentAttendees: 0,
        createdAt: new Date('2023-11-01'),
      },
      {
        title: 'Design Workshop',
        description: 'Hands-on workshop covering modern UI/UX design principles and tools.',
        category: 'Creative',
        organizer: users[2]._id,
        location: 'Online',
        startDate: new Date('2024-05-10T14:00:00Z'),
        endDate: new Date('2024-05-10T16:00:00Z'),
        status: 'cancelled',
        maxAttendees: 50,
        currentAttendees: 12,
        createdAt: new Date('2023-11-15'),
      },
      {
        title: 'Health & Wellness Fair',
        description: 'Discover the latest in health and wellness products and services.',
        category: 'Lifestyle',
        organizer: users[0]._id,
        location: 'Los Angeles Convention Center',
        startDate: new Date('2024-06-25T11:00:00Z'),
        endDate: new Date('2024-06-25T19:00:00Z'),
        status: 'published',
        maxAttendees: 1000,
        currentAttendees: 567,
        createdAt: new Date('2023-12-01'),
      },
      {
        title: 'Startup Pitch Competition',
        description: 'Watch innovative startups pitch their ideas to a panel of investors.',
        category: 'Business',
        organizer: users[1]._id,
        location: 'San Francisco Tech Hub',
        startDate: new Date('2024-07-18T13:00:00Z'),
        endDate: new Date('2024-07-18T17:30:00Z'),
        status: 'pending',
        maxAttendees: 200,
        currentAttendees: 45,
        createdAt: new Date('2024-01-10'),
      },
    ];

    await Event.insertMany(events);
    console.log('✅ Events seeded successfully');
    
  } catch (error) {
    console.error('❌ Error seeding events:', error);
  }
};

// Main seeder function
const seedDatabase = async () => {
  try {
    console.log('🚀 Starting database seeding...\n');
    
    await connectDB();
    await seedAdmins();
    await seedUsers();
    await seedEvents();
    
    console.log('🎉 Database seeding completed successfully!');
    console.log('\n🔐 Gateway Access:');
    console.log('==========================================');
    console.log('🚪 Gateway Credentials (for admin access):');
    console.log('   Email: admin@admin.com');
    console.log('   Password: Admin!123');
    console.log('   This will redirect to admin login page');
    console.log('==========================================\n');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Database seeding failed:', error);
    process.exit(1);
  }
};

// Run seeder if called directly
if (require.main === module) {
  seedDatabase();
}

module.exports = { seedDatabase, seedAdmins, seedUsers, seedEvents };