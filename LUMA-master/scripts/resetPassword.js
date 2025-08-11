require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Admin = require('./models/Admin');

async function main() {
  // Connect to DB
  await mongoose.connect(process.env.URL);

  // Reset password
  const newHash = await bcrypt.hash('Admin001!', 12);
  const result = await Admin.updateOne(
    { email: 'root@domain.com' },
    { $set: { password: newHash } }
  );

  console.log('✅ Password reset result:', result);
  process.exit(0);
}

main().catch(err => {
  console.error('❌ Error:', err);
  process.exit(1);
});