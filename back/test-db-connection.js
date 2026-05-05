const { connectToDatabase } = require('./config/connect');
const Book = require('./models/book');

async function testDatabaseConnection() {
  try {
    console.log('🔍 Testing database connection...');
    
    // Test connection
    const connection = await connectToDatabase();
    console.log('✅ Database connection established');
    console.log('📊 Connection state:', connection.connection.readyState);
    console.log('🏠 Database name:', connection.connection.name);
    console.log('🌐 Host:', connection.connection.host);
    
    // Test a simple query
    console.log('\n🔍 Testing book query...');
    const startTime = Date.now();
    
    const bookCount = await Book.countDocuments().maxTimeMS(10000);
    const queryTime = Date.now() - startTime;
    
    console.log(`✅ Query successful: Found ${bookCount} books`);
    console.log(`⏱️ Query time: ${queryTime}ms`);
    
    // Test a more complex query
    console.log('\n🔍 Testing complex book query...');
    const startTime2 = Date.now();
    
    const books = await Book.find({ availability: true })
      .select('title author')
      .limit(5)
      .maxTimeMS(15000)
      .lean();
    
    const queryTime2 = Date.now() - startTime2;
    console.log(`✅ Complex query successful: Retrieved ${books.length} books`);
    console.log(`⏱️ Query time: ${queryTime2}ms`);
    
    if (books.length > 0) {
      console.log('📚 Sample books:');
      books.forEach((book, index) => {
        console.log(`  ${index + 1}. ${book.title} by ${book.author}`);
      });
    }
    
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Database test failed:', error.message);
    console.error('🔍 Error details:', error);
    process.exit(1);
  }
}

// Run the test
testDatabaseConnection();
