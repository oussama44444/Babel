require("dotenv").config();

// Validate environment variables
const { validateEnvironment, getConnectionInfo } = require('./utils/envValidation');
validateEnvironment();

const connInfo = getConnectionInfo();
console.log('🔧 Connection Info:', connInfo);

// Import connection utilities
const { mongoose, connectToDatabase } = require("./config/connect");

const cors = require("cors");
const express = require("express");
const compression = require("compression");
const http = require("http");
const path = require("path");

// For serverless environments, ensure database connection before handling requests
async function ensureDbConnection() {
  if (process.env.NODE_ENV === 'production' || process.env.VERCEL) {
    await connectToDatabase();
  }
}

// Initialize scheduled tasks for the educational platform (only in non-serverless environments)
if (!process.env.VERCEL) {
  require("./services/scheduledTasks");
}

// Route imports
const userRoute = require("./routes/user.js");
const adminRoute = require("./routes/admin.js");
const profileRoute = require("./routes/profile.js");

// Educational platform routes
const bookRoute = require("./routes/book.js");
const videoRoute = require("./routes/video.js");
const moduleRoute = require("./routes/module.js");
const purchaseRoute = require("./routes/purchase.js");
const notificationRoute = require("./routes/notification.js");
const categoryRoute = require("./routes/category.js");
const packRoute = require("./routes/pack.js");

const app = express();
app.set("trust proxy", true); // If behind a proxy

const server = http.createServer(app);

// CORS and middleware
const allowedOrigins = [
  "http://localhost:5173",
  "https://babel-nine.vercel.app",

];
const corsOptions = {
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true,
};
app.use(cors(corsOptions));

// Compress all responses to reduce bandwidth
app.use(compression({
  filter: (req, res) => {
    if (req.headers['x-no-compression']) {
      return false;
    }
    return compression.filter(req, res);
  },
  level: 6 // Balance between compression speed and ratio
}));

app.use(express.json({ limit: '10mb' })); // Limit request body size
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Database connection middleware for serverless environments
app.use(async (req, res, next) => {
  try {
    await ensureDbConnection();
    next();
  } catch (error) {
    console.error('Database connection error:', error);
    res.status(503).json({
      success: false,
      message: 'Database connection failed. Please try again later.'
    });
  }
});

// Routes
app.use("/user", userRoute);
app.use("/admin", adminRoute);
app.use("/profile", profileRoute);
app.use("/categories", categoryRoute);

// Proxy route for streaming Google Drive videos
const videoProxyRouter = require("./routes/videoProxy");
app.use("/api/video", videoProxyRouter);

// Educational platform routes
app.use("/books", bookRoute);
app.use("/videos", videoRoute);
app.use("/modules", moduleRoute);
app.use("/purchases", purchaseRoute);
app.use("/notifications", notificationRoute);
app.use("/packs", packRoute);

// Default route
app.get("/", (req, res) => {
  res.send("Welcome to babel Server");
});

// Start server
const port = process.env.PORT || 5000;
server.listen(port, () => {
  console.log(`🚀 Server running on port ${port}`);
});
