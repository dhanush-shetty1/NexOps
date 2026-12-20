const mongoose = require('mongoose');

async function connectDB(uri) {
  const mongoUri = uri || process.env.MONGODB_URI;
  if (!mongoUri) {
    throw new Error(
      'MONGODB_URI is not defined. Copy server/.env.example to server/.env and set MONGODB_URI.'
    );
  }
  await mongoose.connect(mongoUri);
  return mongoose.connection;
}

module.exports = connectDB;
