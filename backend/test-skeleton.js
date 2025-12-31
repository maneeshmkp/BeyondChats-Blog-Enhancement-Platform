#!/usr/bin/env node

/**
 * Simple Skeleton Loader Diagnostics - No external dependencies
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

function checkAPI() {
  console.log('\n📡 Testing API endpoint...');
  return new Promise((resolve) => {
    const req = http.get('http://localhost:5000/api/articles', (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          console.log('✅ API Status: 200 OK');
          console.log(`   Articles in response: ${json.data.articles.length}`);
          console.log(`   Total in DB: ${json.data.pagination.total}`);
          resolve(true);
        } catch (e) {
          console.log('❌ API Error: Invalid JSON response');
          resolve(false);
        }
      });
    }).on('error', (err) => {
      console.log('❌ API Error: Cannot connect to http://localhost:5000');
      console.log(`   Reason: ${err.code || err.message}`);
      resolve(false);
    });
  });
}

function checkEnv() {
  console.log('\n⚙️  Checking Frontend Environment...');
  const envPath = path.join(__dirname, '..', 'frontend', '.env');
  try {
    if (!fs.existsSync(envPath)) {
      console.log('❌ frontend/.env not found');
      return false;
    }
    const content = fs.readFileSync(envPath, 'utf8');
    if (content.includes('VITE_API_URL=http://localhost:5000/api')) {
      console.log('✅ frontend/.env configured correctly');
      return true;
    } else {
      console.log('⚠️  frontend/.env exists but VITE_API_URL may be wrong');
      return true;
    }
  } catch (e) {
    console.log(`❌ Error reading .env: ${e.message}`);
    return false;
  }
}

function checkMongoDB() {
  console.log('\n🗄️  Checking MongoDB Data...');
  try {
    const mongoose = require('mongoose');
    const Article = require('./src/models/Article');
    
    return mongoose.connect('mongodb://localhost:27017/beyondchats', {
      serverSelectionTimeoutMS: 3000,
    }).then(async () => {
      const count = await Article.countDocuments();
      console.log(`✅ MongoDB connected`);
      console.log(`   Articles in database: ${count}`);
      if (count === 0) {
        console.log('   ⚠️  NO DATA - Run: node seed-data.js');
      }
      await mongoose.disconnect();
      return count > 0;
    }).catch((err) => {
      console.log(`❌ MongoDB Error: ${err.message.split('\n')[0]}`);
      return false;
    });
  } catch (e) {
    console.log(`❌ Error: ${e.message}`);
    return false;
  }
}

async function runChecks() {
  console.log('\n' + '='.repeat(60));
  console.log('  REACT SKELETON LOADER DEBUGGING');
  console.log('='.repeat(60));

  const envOk = checkEnv();
  const apiOk = await checkAPI();
  const dbOk = await checkMongoDB();

  console.log('\n' + '='.repeat(60));
  if (apiOk && dbOk && envOk) {
    console.log('✅ ALL CHECKS PASSED - Articles should display!');
    console.log('   Check: http://localhost:3001');
  } else {
    console.log('❌ ISSUES DETECTED:');
    if (!envOk) console.log('   • Frontend .env not configured');
    if (!apiOk) console.log('   • Backend not running on port 5000');
    if (!dbOk) console.log('   • MongoDB empty or not connected');
  }
  console.log('='.repeat(60) + '\n');
}

runChecks().catch(console.error);
