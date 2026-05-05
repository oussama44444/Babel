/**
 * Validate required environment variables
 */
function validateEnvironment() {
  const requiredVars = [
    'MONGODB_URI'
  ];

  const missing = requiredVars.filter(varName => !process.env[varName]);
  
  if (missing.length > 0) {
    console.error('❌ Missing required environment variables:');
    missing.forEach(varName => {
      console.error(`  - ${varName}`);
    });
    process.exit(1);
  }

  // Validate MongoDB URI format
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri.startsWith('mongodb://') && !mongoUri.startsWith('mongodb+srv://')) {
    console.error('❌ Invalid MONGODB_URI format. Must start with mongodb:// or mongodb+srv://');
    process.exit(1);
  }

  console.log('✅ Environment variables validated');
}

/**
 * Get connection info for debugging
 */
function getConnectionInfo() {
  const mongoUri = process.env.MONGODB_URI;
  const isAtlas = mongoUri.includes('mongodb+srv://');
  const isLocal = mongoUri.includes('localhost') || mongoUri.includes('127.0.0.1');
  
  return {
    isAtlas,
    isLocal,
    isProduction: process.env.NODE_ENV === 'production',
    isVercel: !!process.env.VERCEL,
    uri: mongoUri.replace(/\/\/[^:]+:[^@]+@/, '//***:***@') // Hide credentials in logs
  };
}

module.exports = {
  validateEnvironment,
  getConnectionInfo
};
