// const cloudinary = require('cloudinary').v2;

// if (!process.env.CLOUDINARY_CLOUD_NAME) {
//   throw new Error('Missing Cloudinary cloud name in .env');
// }

// cloudinary.config({
//   cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
//   api_key: process.env.CLOUDINARY_API_KEY,
//   api_secret: process.env.CLOUDINARY_API_SECRET,
//   secure: true
// });

// module.exports = cloudinary;


// config/cloudinary.js
const cloudinary = require('cloudinary').v2;

// Manually load credentials (alternative to dotenv)
cloudinary.config({
  cloud_name: 'dfxkro0ng',  // Replace with real values
  api_key: '234941923216888',
  api_secret: '71xmdERfWIFV-x5cKMjOZ512ZKI',
  secure: true
});

module.exports = cloudinary;