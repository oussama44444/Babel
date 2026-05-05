require("dotenv").config();
const mongoose = require("./config/connect");
const Book = require('./models/book');

async function testDatabase() {
  try {
    console.log('Testing database connection...');
    
    // Test basic connection
    if (mongoose.connection.readyState === 1) {
      console.log('✅ Database connected');
    } else {
      console.log('❌ Database not connected');
      return;
    }
    
    // Test a simple query
    console.log('Testing book query...');
    const count = await Book.countDocuments();
    console.log(`✅ Found ${count} books in database`);
    
    // Test the optimized query
    console.log('Testing optimized getAllBooks query...');
    const BookService = require('./services/book');
    const bookService = new BookService();
    
    const result = await bookService.getAllBooks({ limit: 2 });
    console.log(`✅ Retrieved ${result.books.length} books successfully`);
    
    console.log('All tests passed! 🎉');
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    process.exit(1);
  }
}

// Run test
testDatabase();
