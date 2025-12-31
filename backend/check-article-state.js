const mongoose = require('mongoose');
require('dotenv').config();
const Article = require('./src/models/Article');

(async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/beyondchats';
    await mongoose.connect(mongoUri);
    
    console.log('\n=== ARTICLE ENHANCEMENT STATE ANALYSIS ===\n');
    
    // Get all articles
    const articles = await Article.find({})
      .select('title isAiEnhanced enhancedContent sourceUrls')
      .limit(10)
      .lean();
    
    let stats = {
      total: 0,
      correctlyEnhanced: 0,
      correctlyNotEnhanced: 0,
      corrupted: 0,
      sourcesOnly: 0
    };
    
    articles.forEach((article, idx) => {
      stats.total++;
      
      const hasContent = article.enhancedContent && article.enhancedContent.trim().length > 0;
      const hasSources = article.sourceUrls && article.sourceUrls.length > 0;
      const isEnhanced = article.isAiEnhanced;
      
      console.log(`${idx + 1}. "${article.title.substring(0, 40)}"`);
      console.log(`   isAiEnhanced: ${isEnhanced}, enhancedContent: ${hasContent ? 'YES' : 'NO'}, sources: ${hasSources ? article.sourceUrls.length : 0}`);
      
      if (isEnhanced && hasContent) {
        console.log(`   ✅ Status: CORRECT (enhanced with content)`);
        stats.correctlyEnhanced++;
      } else if (!isEnhanced && !hasContent) {
        if (hasSources) {
          console.log(`   ✅ Status: CORRECT (sources only, not enhanced)`);
          stats.sourcesOnly++;
        } else {
          console.log(`   ✅ Status: CORRECT (not enhanced)`);
          stats.correctlyNotEnhanced++;
        }
      } else if (isEnhanced && !hasContent) {
        console.log(`   🔴 Status: CORRUPTED (enhanced flag but NO content!)`);
        stats.corrupted++;
      } else {
        console.log(`   ⚠️  Status: CHECK (content exists but flag false)`);
      }
      console.log('');
    });
    
    console.log('\n=== SUMMARY ===');
    console.log(`Total articles: ${stats.total}`);
    console.log(`Correctly enhanced: ${stats.correctlyEnhanced}`);
    console.log(`Sources only (not enhanced): ${stats.sourcesOnly}`);
    console.log(`Not enhanced: ${stats.correctlyNotEnhanced}`);
    console.log(`CORRUPTED (enhanced flag but no content): ${stats.corrupted} 🔴`);
    
    if (stats.corrupted > 0) {
      console.log(`\n⚠️  Found ${stats.corrupted} corrupted articles! These need to be fixed.`);
    }
    
    process.exit(0);
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
})();
