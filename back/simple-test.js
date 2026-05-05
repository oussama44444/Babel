require("dotenv").config();
const mongoose = require("mongoose");

const MONGODB_URI = process.env.MONGODB_URI;

console.log('Starting connection test...');

mongoose.connect(MONGODB_URI, {
  serverSelectionTimeoutMS: 10000,
  socketTimeoutMS: 15000,
  bufferCommands: false,
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => {
  console.log('✅ Successfully connected to MongoDB');
  
  // Test a simple operation
  const db = mongoose.connection.db;
  return db.admin().ping();
})
.then(() => {
  console.log('✅ Database ping successful');
  return mongoose.disconnect();
})
.then(() => {
  console.log('✅ Connection closed successfully');
  process.exit(0);
})
.catch((error) => {
  console.error('❌ Connection failed:', error.message);
  process.exit(1);
});
