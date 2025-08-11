// const axios = require('axios');
// require('dotenv').config();

// // Note: axios is required for testing but not for core backend functionality
// // Install with: npm install axios --save-dev

// // Configuration
// const BASE_URL = 'http://localhost:3000/api';
// let adminToken = '';

// // Test admin credentials - Use environment variables or fallback to defaults
// const testAdmin = {
//   username: 'WEMS',
//   password: process.env.ADMIN1_PASSWORD 
// };

// // Helper function to make authenticated requests
// const makeAuthRequest = async (method, endpoint, data = null) => {
//   const config = {
//     method,
//     url: `${BASE_URL}${endpoint}`,
//     headers: {
//       'Content-Type': 'application/json',
//       'Authorization': `Bearer ${adminToken}`
//     }
//   };

//   if (data) {
//     config.data = data;
//   }

//   try {
//     const response = await axios(config);
//     return response.data;
//   } catch (error) {
//     console.error(`Error in ${method} ${endpoint}:`, error.response?.data || error.message);
//     throw error;
//   }
// };

// // Test functions
// const testAdminLogin = async () => {
//   console.log('\n🔐 Testing Admin Login...');
  
//   try {
//     const response = await axios.post(`${BASE_URL}/admin/login`, testAdmin);
//     adminToken = response.data.token;
//     console.log('✅ Login successful');
//     console.log('Admin role:', response.data.admin.role);
//     console.log('Permissions:', response.data.admin.permissions);
//     return true;
//   } catch (error) {
//     console.log('❌ Login failed:', error.response?.data?.message || error.message);
//     return false;
//   }
// };

// const testGetProfile = async () => {
//   console.log('\n👤 Testing Get Admin Profile...');
  
//   try {
//     const response = await makeAuthRequest('GET', '/admin/profile');
//     console.log('✅ Profile retrieved successfully');
//     console.log('Admin name:', response.admin.fullName);
//     return true;
//   } catch (error) {
//     console.log('❌ Get profile failed');
//     return false;
//   }
// };

// const testGetDashboard = async () => {
//   console.log('\n📊 Testing Get Dashboard Stats...');
  
//   try {
//     const response = await makeAuthRequest('GET', '/admin/dashboard');
//     console.log('✅ Dashboard stats retrieved successfully');
//     console.log('Total users:', response.stats.totalUsers);
//     console.log('Total events:', response.stats.totalEvents);
//     return true;
//   } catch (error) {
//     console.log('❌ Get dashboard failed');
//     return false;
//   }
// };

// const testGetAllAdmins = async () => {
//   console.log('\n👥 Testing Get All Admins...');
  
//   try {
//     const response = await makeAuthRequest('GET', '/admin/admins');
//     console.log('✅ Admins retrieved successfully');
//     console.log('Number of admins:', response.admins.length);
//     return true;
//   } catch (error) {
//     console.log('❌ Get admins failed');
//     return false;
//   }
// };

// const testGetAllUsers = async () => {
//   console.log('\n👤 Testing Get All Users...');
  
//   try {
//     const response = await makeAuthRequest('GET', '/admin/users');
//     console.log('✅ Users retrieved successfully');
//     console.log('Number of users:', response.users.length);
//     console.log('Total pages:', response.totalPages);
//     return true;
//   } catch (error) {
//     console.log('❌ Get users failed');
//     return false;
//   }
// };

// const testGetAllEvents = async () => {
//   console.log('\n🎉 Testing Get All Events...');
  
//   try {
//     const response = await makeAuthRequest('GET', '/admin/events');
//     console.log('✅ Events retrieved successfully');
//     console.log('Number of events:', response.events.length);
//     console.log('Total pages:', response.totalPages);
//     return true;
//   } catch (error) {
//     console.log('❌ Get events failed');
//     return false;
//   }
// };

// const testCreateAdmin = async () => {
//   console.log('\n➕ Testing Create New Admin...');
  
//   const newAdmin = {
//     username: 'testadmin',
//     email: 'testadmin@luma.com',
//     password: 'TestAdmin@2024!',
//     fullName: 'Test Administrator',
//     role: 'super_admin',
//     permissions: [
//       'manage_users',
//       'manage_events',
//       'manage_admins',
//       'view_analytics',
//       'manage_categories',
//       'moderate_content',
//       'manage_settings',
//       'view_logs'
//     ]
//   };
  
//   try {
//     const response = await makeAuthRequest('POST', '/admin/admins', newAdmin);
//     console.log('✅ Admin created successfully');
//     console.log('New admin ID:', response.admin.id);
//     return response.admin.id;
//   } catch (error) {
//     console.log('❌ Create admin failed');
//     return null;
//   }
// };





// const testLogout = async () => {
//   console.log('\n🚪 Testing Admin Logout...');
  
//   try {
//     await makeAuthRequest('POST', '/admin/logout');
//     console.log('✅ Logout successful');
//     return true;
//   } catch (error) {
//     console.log('❌ Logout failed');
//     return false;
//   }
// };

// // Main test runner
// const runTests = async () => {
//   console.log('🧪 Starting Admin API Tests...\n');
  
//   const results = {
//     login: false,
//     profile: false,
//     dashboard: false,
//     admins: false,
//     users: false,
//     events: false,
//     createAdmin: false,
//     logout: false
//   };
  
//   // Run tests in sequence
//   results.login = await testAdminLogin();
  
//   if (results.login) {
//     results.profile = await testGetProfile();
//     results.dashboard = await testGetDashboard();
//     results.admins = await testGetAllAdmins();
//     results.users = await testGetAllUsers();
//     results.events = await testGetAllEvents();
    
//     // Test admin management
//     const newAdminId = await testCreateAdmin();
//     if (newAdminId) {
//       results.createAdmin = true;
//     }
    
//     results.logout = await testLogout();
//   }
  
//   // Print summary
//   console.log('\n📋 Test Results Summary:');
//   console.log('========================');
//   Object.entries(results).forEach(([test, passed]) => {
//     console.log(`${passed ? '✅' : '❌'} ${test}`);
//   });
  
//   const passedTests = Object.values(results).filter(Boolean).length;
//   const totalTests = Object.keys(results).length;
  
//   console.log(`\n🎯 Overall: ${passedTests}/${totalTests} tests passed`);
  
//   if (passedTests === totalTests) {
//     console.log('🎉 All tests passed! Admin system is working correctly.');
//   } else {
//     console.log('⚠️ Some tests failed. Please check the errors above.');
//   }
// };

// // Run tests if this file is executed directly
// if (require.main === module) {
//   runTests().catch(console.error);
// }

// module.exports = {
//   runTests,
//   testAdminLogin,
//   testGetProfile,
//   testGetDashboard
// }; 