#!/usr/bin/env node

require('dotenv').config();

const Logger = require('./utils/logger');
const { fetchArticles, fetchArticleById } = require('./helpers/apiHelper');
const { enhanceArticle, enhanceMultipleArticles } = require('./orchestrator');

/**
 * Parse command line arguments
 * @returns {Object} Parsed arguments
 */
const parseArguments = () => {
  const args = process.argv.slice(2);
  const parsed = {
    mode: 'all', // 'all' or 'single'
    articleId: null,
  };

  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];

    if (arg === '--all') {
      parsed.mode = 'all';
    } else if (arg === '--id' && args[i + 1]) {
      parsed.mode = 'single';
      parsed.articleId = args[i + 1];
      i += 1; // Skip next argument
    } else if (arg.startsWith('--id=')) {
      parsed.mode = 'single';
      parsed.articleId = arg.split('=')[1];
    }
  }

  return parsed;
};

/**
 * Validate configuration
 * @returns {boolean} True if valid
 */
const validateConfig = () => {
  if (!process.env.OPENAI_API_KEY) {
    Logger.error('OPENAI_API_KEY environment variable is not set');
    return false;
  }

  // Optional: Google Search API validation
  // if (!process.env.GOOGLE_API_KEY) {
  //   Logger.warn('GOOGLE_API_KEY environment variable is not set - using alternative search method');
  // }

  return true;
};

/**
 * Main execution function
 */
const main = async () => {
  try {
    Logger.info('BeyondChats Article Enhancement Automation');
    Logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
    Logger.info(`Backend API: ${process.env.BACKEND_API_URL || 'http://localhost:5000'}`);

    // Validate configuration
    if (!validateConfig()) {
      process.exit(1);
    }

    // Parse arguments
    const { mode, articleId } = parseArguments();

    if (mode === 'single') {
      // Single article mode
      if (!articleId) {
        Logger.error('Article ID is required for single mode');
        Logger.info('Usage: npm start -- --id=<article-id>');
        process.exit(1);
      }

      Logger.info(`\nEnhancing single article: ${articleId}\n`);

      const article = await fetchArticleById(articleId);

      if (!article) {
        Logger.error(`Article not found: ${articleId}`);
        process.exit(1);
      }

      const result = await enhanceArticle(article);

      Logger.info('\n\nEnhancement Result:');
      Logger.info(JSON.stringify(result, null, 2));

      process.exit(result.status === 'completed' ? 0 : 1);
    } else {
      // All articles mode (default)
      Logger.info('\nFetching articles from backend...\n');

      const articles = await fetchArticles({
        limit: process.env.MAX_ARTICLES_PER_RUN || 5,
      });

      if (articles.length === 0) {
        Logger.warn('No articles found to enhance');
        process.exit(0);
      }

      Logger.success(`Found ${articles.length} articles to enhance\n`);

      const summary = await enhanceMultipleArticles(articles, 5000);

      // Print summary
      Logger.info('\n\n========== ENHANCEMENT SUMMARY ==========\n');
      Logger.info(`Total Articles: ${summary.total}`);
      Logger.success(`Completed: ${summary.completed}`);
      Logger.error(`Failed: ${summary.failed}`);
      Logger.warn(`Warnings: ${summary.warnings}`);
      Logger.info(`Duration: ${summary.duration}`);
      Logger.info('\nDetailed Results:');
      Logger.info(JSON.stringify(summary.results, null, 2));

      process.exit(summary.failed > 0 ? 1 : 0);
    }
  } catch (error) {
    Logger.error('Fatal error in enhancement process', error);
    process.exit(1);
  }
};

// Run the main function
main();
