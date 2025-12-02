'use strict'; 
const dotenv = require("dotenv");
const express = require("express");
const { createServer } = require('http');

const rateLimit = require('express-rate-limit');
const compression = require('compression');
const helmet = require('helmet');
const hpp = require('hpp'); // HTTP Parameter Pollution protection
const mongoSanitize = require('express-mongo-sanitize'); // Data sanitization
const cookieParser = require("cookie-parser");
const cors = require("cors");
const mongoose = require("mongoose");

// general routes
const userRoute = require("./routes/user");
const authRoute = require("./routes/auth");
const folderRoute = require("./routes/folder");
const uploadRoute = require("./routes/upload")
const learnersRoute = require("./routes/learner")
const checkInRoute = require("./routes/checkIn")
const examRoute = require("./routes/exam")

// Payroll routes
const employeeRoutes = require('./routes/employee');
const leaveRoutes = require('./routes/leave');
const payrunRoutes = require('./routes/payruns');
const companyRoutes = require('./routes/companies');
const filingRoutes = require('./routes/filing');
const reportsRoutes = require('./routes/reports');
const settingsRoutes = require('./routes/settings');
const webhooksRoute = require('./routes/webhooks');
const payrollRoutes = require('./routes/payroll');


dotenv.config();
const app = express();
const server = createServer(app);
const port = process.env.PORT || 5000;

const testWebsite = process.env.TEST_WEBSITE  
const clientWebsite = process.env.CLIENT_WEBSITE || "http://localhost:5173";
const productionWebsite = process.env.PRODUCTION_WEBSITE

// Mongoose connection diagnostics
mongoose.connection.on('connected', () => console.log('MongoDB connected'));
mongoose.connection.on('disconnected', () => console.warn('MongoDB disconnected'));
mongoose.connection.on('error', (err) => console.error('MongoDB connection error:', err?.message || err));

// Connect to DB and start server after successful connection
const mongoOptions = {
  serverSelectionTimeoutMS: Number(process.env.MONGO_SERVER_SELECTION_TIMEOUT_MS) || 10000,
  socketTimeoutMS: Number(process.env.MONGO_SOCKET_TIMEOUT_MS) || 45000,
  maxPoolSize: Number(process.env.MONGO_MAX_POOL_SIZE) || 10,
  minPoolSize: Number(process.env.MONGO_MIN_POOL_SIZE) || 0,
  retryWrites: true,
  // user: process.env.DB_USER,
  // pass: process.env.DB_PASS,
};

// Ensure critical DB environment variables are set before attempting connection (Advanced Safety)
// if (!process.env.DB_CONNECT || !process.env.DB_USER || !process.env.DB_PASS) {
//   console.error("CRITICAL ERROR: Missing required MongoDB connection credentials in environment variables.");
//   process.exit(1); // Exit immediately if credentials aren't provided
// }

mongoose
  .connect(process.env.DB_CONNECT, mongoOptions)
  .then(() => {
    app.listen(port, () => {
      console.log(`Server is listening on port ${port}`);
    });
  })
  .catch((error) => {
    console.error('Failed to connect to MongoDB:', error?.message || error);
    process.exitCode = 1;
  });

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  keyGenerator: (req) => {
    return req.socket.remoteAddress;
  },
  // security: Log when limits are exceeded
  handler: (req, res) => {
    console.warn(`Rate limit exceeded for IP: ${req.ip} on route: ${req.path}`);
    res.status(429).json({ message: "Too many requests, please try again after 15 minutes" });
  }
});

// Security middleware
// app.use(limiter);
app.use(helmet());
app.use(compression());
app.use(hpp()); 
app.use(mongoSanitize());

app.set('trust proxy', true);

// middlewares
app.use(express.json());
app.use(cookieParser());
app.use("/api/uploads", express.static("./src/uploads")); //for accessing images
app.use(
  cors({
    origin: ['https://mavco-preview.netlify.app', 'https://mavco-client-site.netlify.app', 'http://localhost:5173'],
    credentials: true,
  })
);

// route middlewares
app.use("/api/auth", authRoute);
app.use("/api/users", userRoute);
app.use("/api/folder", folderRoute);
app.use("/api/upload", uploadRoute);
app.use("/api/learner", learnersRoute);
app.use("/api/checkin", checkInRoute);
app.use("/api/exam", examRoute);


// payroll route middleware
app.use("/api/employees", employeeRoutes);
app.use("/api/leaves", leaveRoutes);
app.use("/api/payruns", payrunRoutes);
app.use("/api/companies", companyRoutes);
app.use("/api/filing", filingRoutes);
app.use("/api/reports", reportsRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/webhooks", webhooksRoute);
app.use("/api/payroll", payrollRoutes);

// Enhanced error handlers (should be after all other middlewares ALWAYS!!!)
const { handleMulterError, errorHandler, notFoundHandler } = require('./Middleware/errorHandler');

// Handle Multer errors first
app.use(handleMulterError);

// Handle 404 - Not Found
app.use(notFoundHandler);

// Global error handler
app.use(errorHandler);

app.get("/", (req, res) => {
  res.send("<h3>Oops!!! You took a wrong turn...</h3>");
});



