require('dotenv').config();

module.exports = {
  port: process.env.PORT || 5000,
  mongodbUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/beyondchats',
  nodeEnv: process.env.NODE_ENV || 'development',
  logLevel: process.env.LOG_LEVEL || 'info',
  scrapeUrl: process.env.SCRAPE_URL || 'https://beyondchats.com/blogs/',
  maxArticles: parseInt(process.env.MAX_ARTICLES, 10) || 5,
};
