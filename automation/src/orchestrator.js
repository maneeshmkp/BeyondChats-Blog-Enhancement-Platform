const Logger = require('./utils/logger');
const { getTopExternalLinks } = require('./helpers/searchHelper');
const { scrapeArticleContent, extractKeyPoints } = require('./helpers/scraperHelper');
const { rewriteArticleWithLLM, generateCitations } = require('./helpers/llmHelper');
const { updateArticle } = require('./helpers/apiHelper');
const { sleep } = require('./utils/helpers');

/**
 * Orchestrate the complete article enhancement process
 * @param {Object} article - Article object from backend
 * @returns {Promise<Object>} Enhancement result
 */
const enhanceArticle = async (article) => {
  try {
    Logger.info(`\n${'='.repeat(60)}`);
    Logger.info(`Starting enhancement for: "${article.title}"`);
    Logger.info(`${'='.repeat(60)}\n`);

    const result = {
      articleId: article._id,
      title: article.title,
      status: 'pending',
      steps: {},
      error: null,
    };

    // Step 1: Search for related articles
    Logger.info('Step 1: Searching for top-ranking articles...');
    result.steps.search = 'in_progress';

    const externalLinks = await getTopExternalLinks(
      article.title,
      article.originalUrl,
      2
    );

    if (externalLinks.length === 0) {
      Logger.warn('No external links found');
      result.steps.search = 'completed_with_warnings';
    } else {
      Logger.success(`Found ${externalLinks.length} relevant articles`);
      result.steps.search = 'completed';
    }

    // Step 2: Scrape external articles
    Logger.info('Step 2: Scraping external articles...');
    result.steps.scraping = 'in_progress';

    const scrapedArticles = await Promise.all(
      externalLinks.map((link) => scrapeArticleContent(link.url))
    );

    const validArticles = scrapedArticles.filter((a) => a.success);

    if (validArticles.length === 0) {
      Logger.warn('Could not scrape any external articles');
      result.steps.scraping = 'completed_with_warnings';
    } else {
      Logger.success(`Successfully scraped ${validArticles.length} articles`);
      result.steps.scraping = 'completed';
    }

    // Step 3: Extract key insights
    Logger.info('Step 3: Extracting key insights...');
    result.steps.extraction = 'in_progress';

    const keyPoints = validArticles
      .flatMap((a) => extractKeyPoints(a.content, 3))
      .slice(0, 5)
      .join('\n\n');

    Logger.success('Key insights extracted');
    result.steps.extraction = 'completed';

    // Step 4: Rewrite article with LLM
    Logger.info('Step 4: Rewriting article with LLM...');
    result.steps.llm_rewrite = 'in_progress';

    const topArticleContent = validArticles
      .slice(0, 1)
      .map((a) => a.content)
      .join('\n\n---\n\n');

    const enhancedContent = await rewriteArticleWithLLM({
      originalTitle: article.title,
      originalContent: article.content,
      topArticleContent,
      keyPoints,
    });

    Logger.success('Article rewritten successfully');
    result.steps.llm_rewrite = 'completed';

    // Step 5: Generate citations
    Logger.info('Step 5: Generating citations...');
    result.steps.citations = 'in_progress';

    const citations = await generateCitations(externalLinks);

    Logger.success('Citations generated');
    result.steps.citations = 'completed';

    // Step 6: Update article in backend
    Logger.info('Step 6: Updating article in backend...');
    result.steps.api_update = 'in_progress';

    const finalContent = citations ? `${enhancedContent}\n\n${citations}` : enhancedContent;

    await updateArticle(article._id, {
      content: finalContent,
      isActive: true,
    });

    Logger.success('Article updated in backend');
    result.steps.api_update = 'completed';

    result.status = 'completed';
    Logger.success(`\nEnhancement completed successfully for: "${article.title}"\n`);

    return result;
  } catch (error) {
    Logger.error(`Enhancement failed for article: "${article.title}"`, error);
    return {
      articleId: article._id,
      title: article.title,
      status: 'failed',
      error: error.message,
      steps: {},
    };
  }
};

/**
 * Enhance multiple articles with rate limiting
 * @param {Array<Object>} articles - Articles to enhance
 * @param {number} delayMs - Delay between articles in milliseconds
 * @returns {Promise<Object>} Enhancement summary
 */
const enhanceMultipleArticles = async (articles, delayMs = 5000) => {
  try {
    Logger.info(`Starting enhancement of ${articles.length} articles...\n`);

    const results = [];
    const summary = {
      total: articles.length,
      completed: 0,
      failed: 0,
      warnings: 0,
      startTime: new Date(),
      results: [],
    };

    for (let i = 0; i < articles.length; i += 1) {
      const article = articles[i];

      try {
        const result = await enhanceArticle(article);
        results.push(result);

        if (result.status === 'completed') {
          summary.completed += 1;
        } else if (result.status === 'failed') {
          summary.failed += 1;
        } else if (Object.values(result.steps).includes('completed_with_warnings')) {
          summary.warnings += 1;
        }

        summary.results.push(result);

        // Rate limiting: wait before next article
        if (i < articles.length - 1) {
          Logger.info(`\nWaiting ${delayMs / 1000}s before next article...\n`);
          await sleep(delayMs);
        }
      } catch (error) {
        Logger.error(`Error enhancing article ${i + 1}`, error);
        summary.failed += 1;
        summary.results.push({
          articleId: article._id,
          title: article.title,
          status: 'failed',
          error: error.message,
        });
      }
    }

    summary.endTime = new Date();
    summary.duration = `${(summary.endTime - summary.startTime) / 1000}s`;

    return summary;
  } catch (error) {
    Logger.error('Error enhancing multiple articles', error);
    throw error;
  }
};

module.exports = {
  enhanceArticle,
  enhanceMultipleArticles,
};
