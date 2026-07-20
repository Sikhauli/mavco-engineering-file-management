'use strict'; 

const dotenv = require("dotenv");
const express = require("express");
const { createServer } = require('http');
const rateLimit = require('express-rate-limit');
const compression = require('compression');
const helmet = require('helmet');
const morgan = require('morgan');
const hpp = require('hpp');
const mongoSanitize = require('express-mongo-sanitize');
const cookieParser = require("cookie-parser");
const cors = require("cors");
const mongoose = require("mongoose");

// Routes
const userRoute = require("./routes/user");
const authRoute = require("./routes/auth");
const folderRoute = require("./routes/folder");
const uploadRoute = require("./routes/upload");
const learnersRoute = require("./routes/learner");
const examRoute = require("./routes/exam");
const attendanceRoutes = require('./routes/attendanceRoutes');
const holidayRoutes = require('./routes/holidayRoutes');
const featureFlagsRoutes = require('./routes/featureFlagsRoutes');
const recruitmentRoutes = require('./routes/recruitment.routes');
const ticketRoutes = require('./routes/ticketRoutes');

// Payroll routes
const employeeRoutes = require('./routes/employee');
const leaveRoutes = require('./routes/leave');
const payrunRoutes = require('./routes/payruns');
const companyRoutes = require('./routes/companies');
const filingRoutes = require('./routes/filing');
const reportsRoutes = require('./routes/reports');
const settingsRoutes = require('./routes/settings');
const webhooksRoute = require('./routes/webhooks');
const payslipRoutes = require('./routes/payslip');

// Services
const holidayService = require('./services/holidayService');
const sarsTaxService = require('./services/SARSTaxService');

dotenv.config();
const app = express();
const server = createServer(app);
const port = process.env.PORT || 5000;

// Allowed origins
const allowedOrigins = [
  'https://mavco-preview.netlify.app',
  'https://mavco-client-site.netlify.app',
  'https://mavco-recruitment.netlify.app',
  'http://localhost:5173',
  'http://localhost:5174'
];

// ============ MONGODB CONNECTION ============
mongoose.connection.on('connected', () => console.log('MongoDB connected'));
mongoose.connection.on('disconnected', () => console.warn('MongoDB disconnected'));
mongoose.connection.on('error', (err) => console.error('MongoDB connection error:', err?.message || err));

const mongoOptions = {
  serverSelectionTimeoutMS: Number(process.env.MONGO_SERVER_SELECTION_TIMEOUT_MS) || 10000,
  socketTimeoutMS: Number(process.env.MONGO_SOCKET_TIMEOUT_MS) || 45000,
  maxPoolSize: Number(process.env.MONGO_MAX_POOL_SIZE) || 10,
  minPoolSize: Number(process.env.MONGO_MIN_POOL_SIZE) || 0,
  retryWrites: true,
};

mongoose
  .connect(process.env.DB_CONNECT, mongoOptions)
  .then(() => {
    server.listen(port, () => {
      console.log(`Server is listening on port ${port}`);
    });
  })
  .catch((error) => {
    console.error('Failed to connect to MongoDB:', error?.message || error);
    process.exitCode = 1;
  });

// ============ CORS MIDDLEWARE (BEFORE ANYTHING ELSE) ============
app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps, curl, etc)
    if (!origin) return callback(null, true);
    
    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      console.warn(`CORS blocked: ${origin}`);
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept'],
  exposedHeaders: ['Retry-After', 'X-RateLimit-Limit', 'X-RateLimit-Remaining', 'X-RateLimit-Reset']
}));

// Handle preflight requests
app.options('*', cors());

// ============ SECURITY MIDDLEWARE ============
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));
app.use(compression());
app.use(hpp());
app.use(mongoSanitize());

// ============ BODY PARSERS ============
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// ============ TRUST PROXY ============
app.set('trust proxy', 1); // Single line, not duplicate

// ============ LOGGING ============
app.use(morgan('dev'));

// ============ STATIC FILES ============
app.use("/api/uploads", express.static("./src/uploads"));

// ============ RATE LIMITER - SPECIFIC TO AUTH ============
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false,
  keyGenerator: (req) => {
    // Use the built-in helper that properly handles IPv6
    return rateLimit.ipKeyGenerator(req);
  },
  handler: (req, res) => {
    console.warn(`Rate limit exceeded for IP: ${req.ip} on route: ${req.path}`);
    
    // Set CORS headers FIRST
    const origin = req.headers.origin;
    if (allowedOrigins.includes(origin)) {
      res.header('Access-Control-Allow-Origin', origin);
    }
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Credentials', 'true');
    res.header('Retry-After', Math.ceil(15 * 60)); // 15 minutes in seconds
    
    // THEN send response (ONCE)
    res.status(429).json({
      success: false,
      message: "Too many requests, please try again after 15 minutes",
      retryAfter: 900,
      timestamp: new Date().toISOString()
    });
  }
});

// ============ APPLY RATE LIMITER ONLY TO AUTH ROUTES ============
app.use('/api/auth', authLimiter);

// ============ INITIALIZE SERVICES ============
// (async () => {
//   try {
//     await sarsTaxService.initialize();
//     console.log('SARS Tax Service initialized');
//   } catch (error) {
//     console.error('SARS Tax Service initialization failed:', error);
//   }
// })();

// ============ ROUTES ============
app.use("/api/auth", authRoute);
app.use("/api/users", userRoute);
app.use("/api/folder", folderRoute);
app.use("/api/upload", uploadRoute);
app.use("/api/learner", learnersRoute);
app.use("/api/exam", examRoute);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/holidays', holidayRoutes);
app.use('/api/payslip', payslipRoutes);
app.use('/api/feature-flags', featureFlagsRoutes);
app.use('/api/recruitment', recruitmentRoutes);
app.use('/api/tickets', ticketRoutes);

// Payroll routes
app.use("/api/employees", employeeRoutes);
app.use("/api/leaves", leaveRoutes);
app.use("/api/payruns", payrunRoutes);
app.use("/api/companies", companyRoutes);
app.use("/api/filing", filingRoutes);
app.use("/api/reports", reportsRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/webhooks", webhooksRoute);

// ============ CRON JOBS ============
require('./utils/cronJobs');

// ============ HOLIDAY SYNC ============
const initializeHolidays = async () => {
  try {
    const currentYear = new Date().getFullYear();
    await holidayService.syncHolidaysForYears([
      currentYear - 1,
      currentYear,
      currentYear + 1
    ]);
    console.log('Initial holiday sync completed');
  } catch (error) {
    console.error('Initial holiday sync failed:', error);
  }
};
// initializeHolidays();

// ============ HEALTH CHECK ============
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// ============ ERROR HANDLERS (MUST BE AFTER ALL ROUTES) ============
const { handleMulterError, errorHandler, notFoundHandler } = require('./Middleware/errorHandler');

// Handle Multer errors
app.use(handleMulterError);

// Global error handler with CORS support
app.use((err, req, res, next) => {
  console.error('Global error:', err?.message || err);
  
  // Ensure CORS headers on errors
  const origin = req.headers.origin;
  if (allowedOrigins.includes(origin)) {
    res.header('Access-Control-Allow-Origin', origin);
  }
  
  const status = err.status || 500;
  res.status(status).json({
    success: false,
    message: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// 404 handler with CORS
app.use((req, res) => {
  const origin = req.headers.origin;
  if (allowedOrigins.includes(origin)) {
    res.header('Access-Control-Allow-Origin', origin);
  }
  res.status(404).json({
    success: false,
    message: 'Endpoint not found'
  });
});

// Root route (should be after 404 handler to avoid conflicts)
app.get("/", (req, res) => {
  res.send("<h3>Oops!!! You took a wrong turn...</h3>");
});