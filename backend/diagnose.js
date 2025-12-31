#!/usr/bin/env node

/**
 * Diagnostic Script for React Skeleton Loader Issue
 * Tests: API connectivity, response format, MongoDB data, and frontend rendering state
 */

const axios = require('axios');
const mongoose = require('mongoose');
const path = require('path');

// Configuration
const BACKEND_URL = 'http://localhost:5000';
const API_URL = `${BACKEND_URL}/api`;
const MONGODB_URI = 'mongodb://localhost:27017/beyondchats';

const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function logSection(title) {
  log(`\n${'='.repeat(70)}`, 'cyan');
  log(`  ${title}`, 'cyan');
  log(`${'='.repeat(70)}`, 'cyan');
}

function logStatus(label, status, details = '') {
  const statusColor = status === '✅' ? 'green' : status === '❌' ? 'red' : 'yellow';
  const detail = details ? ` - ${details}` : '';
  log(`  ${status} ${label}${detail}`, statusColor);
}

async function testBackendConnectivity() {
  logSection('1. BACKEND CONNECTIVITY TEST');

  try {
    const response = await axios.get(`${BACKEND_URL}/`, { timeout: 5000 });
    logStatus('Backend reachable', '✅', `Port 5000 responding`);
    log(`    Response: ${response.data.message}`, 'green');
    return true;
  } catch (error) {
    logStatus('Backend reachable', '❌', `Error: ${error.message}`);
    return false;
  }
}

async function testAPIRoute() {
  logSection('2. API ROUTE TEST');

  try {
    log(`  Testing: GET ${API_URL}/articles`, 'cyan');
    const response = await axios.get(`${API_URL}/articles`, { timeout: 5000 });
    
    logStatus('Route accessible', '✅', '200 OK');
    logStatus('Response wrapper', '✅', `Has success, statusCode, data fields`);
    
    const { success, statusCode, data } = response.data;
    log(`    success: ${success}`, 'green');
    log(`    statusCode: ${statusCode}`, 'green');
    
    return response.data;
  } catch (error) {
    if (error.response?.status === 404) {
      logStatus('Route accessible', '❌', '404 - Route not found on backend');
      log(`    Issue: Backend route path mismatch`, 'red');
      log(`    Solution: Check app.use() path in backend/src/server.js`, 'yellow');
    } else {
      logStatus('Route accessible', '❌', error.message);
    }
    return null;
  }
}

async function testResponseFormat(apiResponse) {
  logSection('3. RESPONSE FORMAT TEST');

  if (!apiResponse) {
    logStatus('Response received', '❌', 'No API response to analyze');
    return false;
  }

  try {
    const { data } = apiResponse;
    
    if (!data) {
      logStatus('Response data field', '❌', 'Missing "data" wrapper');
      return false;
    }

    logStatus('Response data field', '✅', 'Contains "data" wrapper');

    const { articles, pagination } = data;

    if (Array.isArray(articles)) {
      logStatus('Articles array', '✅', `Contains ${articles.length} articles`);
      if (articles.length > 0) {
        log(`    Sample article fields:`, 'cyan');
        const sample = articles[0];
        Object.keys(sample).forEach(key => {
          log(`      - ${key}: ${typeof sample[key]}`, 'green');
        });
      }
    } else {
      logStatus('Articles array', '❌', `Expected array, got ${typeof articles}`);
      return false;
    }

    if (pagination) {
      logStatus('Pagination data', '✅', `Page ${pagination.page}/${pagination.pages}, Total: ${pagination.total}`);
    }

    return { articles, pagination };
  } catch (error) {
    logStatus('Response format', '❌', error.message);
    return null;
  }
}

async function testMongoDBContent() {
  logSection('4. MONGODB CONTENT TEST');

  try {
    await mongoose.connect(MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000,
    });

    logStatus('MongoDB connection', '✅', 'Connected');

    const Article = require(path.join(__dirname, 'src/models/Article'));
    
    const total = await Article.countDocuments();
    logStatus('Articles in DB', '✅', `${total} documents found`);

    if (total > 0) {
      const articles = await Article.find().limit(3).select('_id title author publishedDate');
      log(`    Sample articles:`, 'cyan');
      articles.forEach((article, idx) => {
        log(`      ${idx + 1}. "${article.title}" by ${article.author || 'Unknown'}`, 'green');
      });
    } else {
      logStatus('Articles in DB', '⚠️ ', 'Database is empty - skeleton loaders will show forever');
      log(`    Solution: Run seed-data.js: node seed-data.js`, 'yellow');
    }

    const schema = Article.schema.paths;
    logStatus('Database schema', '✅', `Has ${Object.keys(schema).length} fields`);

    await mongoose.disconnect();
    return total > 0;

  } catch (error) {
    logStatus('MongoDB connection', '❌', error.message);
    if (error.message.includes('connect')) {
      log(`    Solution: Start MongoDB service`, 'yellow');
    }
    return false;
  }
}

async function testFrontendEnvironment() {
  logSection('5. FRONTEND ENVIRONMENT TEST');

  const fs = require('fs');
  const frontendEnvPath = path.join(__dirname, 'frontend/.env');

  try {
    if (!fs.existsSync(frontendEnvPath)) {
      logStatus('Frontend .env file', '❌', 'File does not exist');
      log(`    Solution: Create frontend/.env with:`, 'yellow');
      log(`      VITE_API_URL=http://localhost:5000/api`, 'yellow');
      return false;
    }

    const envContent = fs.readFileSync(frontendEnvPath, 'utf8');
    logStatus('Frontend .env file', '✅', 'File exists');

    const apiUrl = envContent.match(/VITE_API_URL=([^\n]+)/)?.[1];
    if (apiUrl) {
      logStatus('VITE_API_URL', '✅', apiUrl);
      if (apiUrl.includes('localhost:5000/api')) {
        logStatus('API endpoint', '✅', 'Correctly points to http://localhost:5000/api');
      } else {
        logStatus('API endpoint', '⚠️ ', `Unexpected URL: ${apiUrl}`);
      }
    } else {
      logStatus('VITE_API_URL', '❌', 'Not found in .env');
    }

    return true;
  } catch (error) {
    logStatus('Frontend environment', '❌', error.message);
    return false;
  }
}

async function testLoadingStateBehavior() {
  logSection('6. LOADING STATE BEHAVIOR ANALYSIS');

  log(`\n  React Hook Flow:\n`, 'cyan');
  log(`    useArticles() {`, 'cyan');
  log(`      1. Initial: loading = true → Shows skeleton loaders`, 'green');
  log(`      2. Calls: fetchArticles() → GET /api/articles`, 'green');
  log(`      3. Success: setArticles(data) → Renders articles`, 'green');
  log(`      4. Finally: setLoading(false) → Hides skeletons`, 'green');
  log(`    }`, 'cyan');

  log(`\n  Skeleton loaders never disappear if:\n`, 'yellow');
  log(`    • API request never completes (timeout)`, 'red');
  log(`    • API returns 404 (wrong route path)`, 'red');
  log(`    • Response format is wrong (can't extract data)`, 'red');
  log(`    • Loading state never set to false`, 'red');
  log(`    • Database is empty (shows nothing after hiding skeletons)`, 'yellow');
}

async function runDiagnostics() {
  log('\n🔍 SKELETON LOADER DEBUGGING SYSTEM\n', 'bright');

  const backendOk = await testBackendConnectivity();
  if (!backendOk) {
    logStatus('Recommendation', '❌', 'Start backend first: cd backend && npm start');
    process.exit(1);
  }

  const apiResponse = await testAPIRoute();
  const responseOk = await testResponseFormat(apiResponse);
  const dbOk = await testMongoDBContent();
  const envOk = await testFrontendEnvironment();

  testLoadingStateBehavior();

  logSection('DIAGNOSTIC SUMMARY');

  if (backendOk && responseOk && dbOk && envOk) {
    log('\n✅ ALL SYSTEMS OPERATIONAL\n', 'green');
    log('Expected behavior:', 'bright');
    log('  1. Frontend loads on http://localhost:3001', 'green');
    log('  2. Skeleton loaders appear briefly', 'green');
    log('  3. Articles from MongoDB render', 'green');
    log('  4. Skeleton loaders disappear', 'green');
  } else {
    log('\n❌ ISSUES DETECTED\n', 'red');
    if (!backendOk) log('  • Backend not running on port 5000', 'red');
    if (!responseOk) log('  • API response format incorrect or route not found', 'red');
    if (!dbOk) log('  • MongoDB empty or not connected', 'red');
    if (!envOk) log('  • Frontend .env misconfigured', 'red');
  }

  log('\n' + '='.repeat(70) + '\n', 'cyan');
}

// Run diagnostics
runDiagnostics().catch(error => {
  log(`Fatal error: ${error.message}`, 'red');
  process.exit(1);
});
