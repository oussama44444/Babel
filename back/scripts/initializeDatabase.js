const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Import models
const User = require('../models/user');
const Category = require('../models/category');
const Book = require('../models/book');

async function initializeDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI );
    console.log('Connected to MongoDB');

    // Create admin user if not exists
    await createAdminUser();
    
    // Create default categories/subjects
    await createDefaultCategories();
    
    // Create sample books (optional)
    await createSampleBooks();

    // Create indexes
    await createIndexes();

    console.log('Database initialization completed successfully!');
  } catch (error) {
    console.error('Database initialization failed:', error);
  } finally {
    await mongoose.disconnect();
  }
}

async function createAdminUser() {
  try {
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@babel-education.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';

    const existingAdmin = await User.findOne({ email: adminEmail, role: 'admin' });
    
    if (!existingAdmin) {
      const hashedPassword = await bcrypt.hash(adminPassword, 10);
      
      const admin = new User({
        name: 'System Administrator',
        email: adminEmail,
        password: hashedPassword,
        role: 'admin',
        verified: true,
        education_level: 'university',
        notification_preferences: {
          email_notifications: true,
          push_notifications: true,
          new_books: true,
          new_videos: true,
          promotions: false
        }
      });

      await admin.save();
      console.log(`✅ Admin user created: ${adminEmail}`);
    } else {
      console.log('ℹ️  Admin user already exists');
    }
  } catch (error) {
    console.error('Error creating admin user:', error);
  }
}

async function createDefaultCategories() {
  try {
    const categories = [
      // Primary Education
      { name: 'سنة خامسة ابتدائي', parent: null },
      { name: 'سنة سادسة ابتدائي', parent: null },
      
      // Middle School
      { name: 'سنة سابعة أساسي', parent: null },
      { name: 'سنة ثامنة أساسي', parent: null },
      { name: 'سنة تاسعة أساسي', parent: null },
      
      // High School
      { name: 'سنة أولى ثانوي', parent: null },
      { name: 'سنة ثانية ثانوي', parent: null },
      { name: 'سنة ثالثة ثانوي', parent: null },
      { name: 'سنة رابعة ثانوي', parent: null },
      
    ];

    for (const categoryData of categories) {
      const existingCategory = await Category.findOne({ name: categoryData.name });
      
      if (!existingCategory) {
        const category = new Category(categoryData);
        await category.save();
        console.log(`✅ Category created: ${categoryData.name}`);
      }
    }
    
    console.log('ℹ️  Default categories setup completed');
  } catch (error) {
    console.error('Error creating default categories:', error);
  }
}

async function createSampleBooks() {
  try {
    // Get a sample category for demonstration
    const mathCategory = await Category.findOne({ name: 'سنة أولى ثانوي' });
    
    if (!mathCategory) {
      console.log('⚠️  No mathematics category found, skipping sample books');
      return;
    }

    const sampleBooks = [
      {
        title: 'Advanced Mathematics for High School',
        subject: mathCategory._id,
        description: 'Comprehensive mathematics textbook covering algebra, geometry, and calculus for high school students.',
        price: 29.99,
        author: 'Dr. Ahmed Ben Salah',
        level: 'high',
        grade: '12th Grade',
        cover_image: 'https://via.placeholder.com/300x400/0066CC/FFFFFF?text=Math+Book',
        sample_pages: [
          'https://via.placeholder.com/600x800/F0F0F0/333333?text=Sample+Page+1',
          'https://via.placeholder.com/600x800/F0F0F0/333333?text=Sample+Page+2'
        ],
        featured: true,
        tags: ['mathematics', 'algebra', 'geometry', 'calculus', 'high-school'],
        total_videos: 0 // Will be updated when videos are added
      }
    ];

    for (const bookData of sampleBooks) {
      const existingBook = await Book.findOne({ title: bookData.title });
      
      if (!existingBook) {
        const book = new Book(bookData);
        await book.save();
        console.log(`✅ Sample book created: ${bookData.title}`);
      }
    }
    
    console.log('ℹ️  Sample books setup completed');
  } catch (error) {
    console.error('Error creating sample books:', error);
  }
}

// Add indexes for better performance
async function createIndexes() {
  try {
    // User indexes
    await User.collection.createIndex({ email: 1 }, { unique: true });
    await User.collection.createIndex({ role: 1 });
    await User.collection.createIndex({ education_level: 1 });
    
    // Book indexes
    await Book.collection.createIndex({ title: 'text', description: 'text', author: 'text' });
    await Book.collection.createIndex({ subject: 1, level: 1});
    await Book.collection.createIndex({ featured: 1, availability: 1 });
    
    // Purchase indexes
    const Purchase = require('../models/purchase');
    await Purchase.collection.createIndex({ user: 1, book: 1 }, { unique: true });
    await Purchase.collection.createIndex({ payment_status: 1 });
    await Purchase.collection.createIndex({ purchase_date: -1 });
    
    // Video Progress indexes
    const VideoProgress = require('../models/videoProgress');
    await VideoProgress.collection.createIndex({ user: 1, video: 1 }, { unique: true });
    await VideoProgress.collection.createIndex({ user: 1, book: 1 });
    
    // Notification indexes
    const Notification = require('../models/notification');
    await Notification.collection.createIndex({ user: 1, createdAt: -1 });
    await Notification.collection.createIndex({ user: 1, read: 1 });
    await Notification.collection.createIndex({ expires_at: 1 }, { expireAfterSeconds: 0 });
    
    console.log('✅ Database indexes created successfully');
  } catch (error) {
    console.error('Error creating indexes:', error);
  }
}

// Run initialization
if (require.main === module) {
  initializeDatabase()
    .then(() => {
      console.log('\n🎉 Database setup completed successfully!');
      console.log('\nNext steps:');
      console.log('1. Configure your Google Drive API credentials');
      console.log('2. Set up your payment provider (Stripe, PayPal, etc.)');
      console.log('3. Configure email settings for notifications');
      console.log('4. Start adding books and videos through the admin panel');
      console.log('\nAdmin login credentials:');
      console.log(`Email: ${process.env.ADMIN_EMAIL || 'admin@babel-education.com'}`);
      console.log(`Password: ${process.env.ADMIN_PASSWORD || 'admin123'}`);
      console.log('\n⚠️  Remember to change the admin password in production!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Setup failed:', error);
      process.exit(1);
    });
}

module.exports = {
  initializeDatabase,
  createAdminUser,
  createDefaultCategories,
  createSampleBooks,
  createIndexes
};
