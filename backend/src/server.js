// const express = require('express');
// const cors = require('cors');
// const config = require('./config/config');
// const connectDB = require('./config/database');
// const responseFormatter = require('./middleware/responseFormatter');
// const errorHandler = require('./middleware/errorHandler');
// const notFound = require('./middleware/notFound');
// const indexRoutes = require('./routes/indexRoutes');
// const articleRoutes = require('./routes/articleRoutes');

// const app = express();

// // Connect to MongoDB
// connectDB();

// // Middleware
// app.use(cors());
// app.use(express.json({ limit: '50mb' }));
// app.use(express.urlencoded({ limit: '50mb', extended: true }));

// // Response formatter middleware
// app.use(responseFormatter);

// // Routes
// app.use('/', indexRoutes);
// app.use('/api/articles', articleRoutes);

// // 404 handler
// app.use(notFound);

// // Error handling middleware (must be last)
// app.use(errorHandler);

// // Start server
// const PORT = process.env.PORT || config.port || 5000;

// app.listen(PORT, () => {
//   console.log(`✓ Server running on port ${PORT}`);
//   console.log(`✓ Environment: ${config.nodeEnv}`);
//   console.log(`✓ MongoDB: ${config.mongodbUri}`);
// });

// // Handle unhandled promise rejections
// process.on('unhandledRejection', (err) => {
//   console.error('Unhandled Rejection:', err);
//   process.exit(1);
// });

// module.exports = app;

const express = require("express");
const cors = require("cors");
const config = require("./config/config");
const connectDB = require("./config/database");
const responseFormatter = require("./middleware/responseFormatter");
const errorHandler = require("./middleware/errorHandler");
const notFound = require("./middleware/notFound");
const indexRoutes = require("./routes/indexRoutes");
const articleRoutes = require("./routes/articleRoutes");

const app = express();

// Connect DB
connectDB();

// Middleware
app.use(cors());
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    uptime: process.uptime(),
    timestamp: new Date(),
  });
});

// Formatter
app.use(responseFormatter);

// Routes
app.use("/", indexRoutes);
app.use("/api/articles", articleRoutes);

// 404
app.use(notFound);

// Error handler
app.use(errorHandler);

// Port (Render compatible)
const PORT = process.env.PORT || config.port || 5000;

app.listen(PORT, () => {
  console.log(`✓ Server running on port ${PORT}`);
  console.log(`✓ Environment: ${config.nodeEnv}`);
});

// Safety
process.on("unhandledRejection", (err) => {
  console.error("Unhandled Rejection:", err);
  process.exit(1);
});

module.exports = app;

