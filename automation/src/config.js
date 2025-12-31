require('dotenv').config();

module.exports = {
  backendApiUrl: process.env.BACKEND_API_URL || 'http://localhost:5000',
  openaiApiKey: process.env.OPENAI_API_KEY,
  googleApiKey: process.env.GOOGLE_API_KEY,
  googleSearchEngineId: process.env.GOOGLE_SEARCH_ENGINE_ID,
  maxArticlesPerRun: parseInt(process.env.MAX_ARTICLES_PER_RUN, 10) || 5,
  requestTimeout: parseInt(process.env.REQUEST_TIMEOUT, 10) || 30000,
  logLevel: process.env.LOG_LEVEL || 'info',
};
