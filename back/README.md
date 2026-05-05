# Babel Educational Platform - Backend

This is the backend API for the Babel Educational Platform, an e-commerce system for selling educational books with access to correction videos stored on Google Drive.

## Features

### Student Features

- **User Authentication**: Secure registration and login system
- **Book Catalog**: Browse and search educational books by subject, level
- **Purchase System**: Secure payment processing for book purchases
- **Video Access**: Stream correction videos after purchasing books
- **Progress Tracking**: Track video viewing progress with completion percentages
- **User Dashboard**: View purchase history, progress, and personal information
- **Notifications**: Receive updates about new books and videos

### Administrator Features

- **Admin Dashboard**: Comprehensive analytics and statistics
- **Book Management**: Add, edit, and delete books
- **Video Management**: Upload and manage correction videos via Google Drive
- **User Management**: View and manage user accounts
- **Purchase Management**: Track sales, process refunds, and grant access
- **Notification System**: Send targeted notifications to users
- **Analytics**: Detailed reporting on sales, user engagement, and video performance

## Technology Stack

- **Node.js** with Express.js framework
- **MongoDB** with Mongoose ODM
- **Google Drive API** for video storage and streaming
- **Cloudinary** for image storage
- **JWT** for authentication
- **Socket.io** for real-time features
- **Node-cron** for scheduled tasks
- **Redis** for caching (optional)

## Installation

1. Clone the repository

```bash
git clone <repository-url>
cd back
```

2. Install dependencies

```bash
npm install
```

3. Set up environment variables

```bash
cp .env.example .env
# Edit .env file with your configuration
```

4. Set up Google Drive API

- Create a Google Cloud Project
- Enable Google Drive API
- Create a service account and download the key file
- Share your Google Drive folder with the service account email
- Set the path to the key file in your .env

5. Configure database

- Install MongoDB or use MongoDB Atlas
- Update MONGODB_URI in .env

6. Start the server

```bash
# Development
npm run dev

# Production
npm start
```

## API Endpoints

### Authentication

- `POST /user/register` - User registration
- `POST /user/login` - User login
- `POST /admin/login` - Admin login

### Books

- `GET /books` - Get all books (with filters)
- `GET /books/featured` - Get featured books
- `GET /books/search` - Search books
- `GET /books/:id` - Get book details
- `POST /books` - Create book (Admin)
- `PUT /books/:id` - Update book (Admin)
- `DELETE /books/:id` - Delete book (Admin)

### Videos

- `GET /videos/:id` - Get video details and streaming URL
- `POST /videos/:id/progress` - Update video progress
- `GET /videos/progress` - Get user's video progress
- `POST /videos` - Create video (Admin)

### Purchases

- `POST /purchases` - Create purchase
- `POST /purchases/initiate-payment` - Initiate payment
- `GET /purchases/history` - Get user's purchase history
- `GET /purchases/check/:bookId` - Check if user owns book
- `POST /purchases/:id/complete` - Complete purchase

### Notifications

- `GET /notifications` - Get user notifications
- `PATCH /notifications/:id/read` - Mark notification as read
- `POST /notifications/bulk` - Send bulk notifications (Admin)

### Admin

- `GET /admin/dashboard/stats` - Dashboard statistics
- `GET /admin/users` - User management
- `GET /admin/analytics` - Analytics data
- `POST /admin/grant-access` - Grant free access to books

## Database Models

### User

- Authentication and profile information
- Education level and preferences
- Purchase statistics and progress tracking

### Book

- Book metadata (title, author, subject, level)
- Pricing and availability
- Associated videos and cover images

### Video

- Video metadata and Google Drive integration
- Chapter information and difficulty level
- Prerequisites and tags

### Purchase

- Purchase records and payment status
- Access control and completion tracking
- Device information and analytics

### VideoProgress

- Individual video viewing progress
- Completion status and timestamps
- Progress percentage calculation

### Notification

- User notifications and preferences
- Expiration and priority settings
- Type-based categorization

## Google Drive Integration

The platform integrates with Google Drive API to:

- Store and stream correction videos
- Generate secure, time-limited access URLs
- Manage file permissions and access control
- Retrieve video metadata and thumbnails

### Setup Steps:

1. Create a Google Cloud Project
2. Enable Google Drive API
3. Create a service account
4. Download the service account key file
5. Share your Drive folder with the service account email
6. Configure the key file path in environment variables

## Payment Integration

The platform supports multiple payment methods:

- Credit/Debit cards
- PayPal
- Bank transfers
- Mobile payments

Payment webhooks are implemented to handle:

- Payment confirmations
- Failed payments
- Refund processing

## Security Features

- **JWT Authentication**: Secure token-based authentication
- **Role-based Access Control**: User, Admin, and Provider roles
- **Input Validation**: Comprehensive request validation
- **Rate Limiting**: API rate limiting to prevent abuse
- **CORS Configuration**: Secure cross-origin resource sharing
- **Data Encryption**: Sensitive data encryption

## Scheduled Tasks

The platform includes automated tasks:

- **Notification Cleanup**: Remove expired notifications daily
- **Usage Reports**: Generate weekly analytics reports
- **Purchase Monitoring**: Check for stale/failed purchases
- **Data Backup**: Automated database backups

## Environment Variables

Key environment variables to configure:

- `MONGODB_URI`: MongoDB connection string
- `JWT_SECRET`: JWT signing secret
- `GOOGLE_SERVICE_ACCOUNT_KEY_FILE`: Path to Google service account key
- `CLOUDINARY_*`: Cloudinary configuration for image uploads
- `STRIPE_*`: Stripe payment configuration
- `EMAIL_*`: Email service configuration
- `FRONTEND_URL`: Frontend application URL

## Development

### File Structure

```
back/
├── controllers/         # Route controllers
├── models/             # Database models
├── routes/             # API routes
├── services/           # Business logic
├── middlewares/        # Custom middleware
├── config/             # Configuration files
├── utils/              # Utility functions
└── uploads/            # File uploads directory
```

### Adding New Features

1. Create model in `models/`
2. Implement service logic in `services/`
3. Create controller in `controllers/`
4. Define routes in `routes/`
5. Add middleware if needed
6. Update documentation

## Deployment

### Production Checklist

1. Set `NODE_ENV=production`
2. Configure production database
3. Set up SSL certificates
4. Configure domain and CORS
5. Set up monitoring and logging
6. Configure backup strategy
7. Set up CDN for static files

### Environment-specific Configurations

- **Development**: Local MongoDB, test payment keys
- **Staging**: Staging database, test payment integration
- **Production**: Production database, live payment keys

## Monitoring and Analytics

The platform includes:

- **User Engagement Analytics**: Track video viewing patterns
- **Sales Analytics**: Monitor purchase trends and revenue
- **Performance Metrics**: API response times and error rates
- **User Behavior**: Registration and retention metrics

## Support and Maintenance

### Regular Tasks

- Monitor system performance
- Review and clean up logs
- Update dependencies
- Backup database
- Review security configurations

### Troubleshooting Common Issues

- Google Drive API quota limits
- Payment webhook failures
- Video streaming issues
- Database connection problems

## License

This project is proprietary software for Babel Educational Platform.

## Contact

For technical support or questions, contact the development team.
