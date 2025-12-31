const axios = require('axios');
const cheerio = require('cheerio');
const Logger = require('../utils/logger');
const { retryWithBackoff } = require('../utils/helpers');

/**
 * Scrape main content from a URL
 * @param {string} url - URL to scrape
 * @returns {Promise<Object>} Scraped content with title and body
 */
const scrapeArticleContent = async (url) => {
  try {
    Logger.debug(`Scraping content from: ${url}`);

    const html = await retryWithBackoff(
      () =>
        axios.get(url, {
          timeout: 10000,
          headers: {
            'User-Agent':
              'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          },
        }),
      2,
      1000
    );

    const $ = cheerio.load(html.data);

    // Remove script and style tags
    $('script, style, nav, header, footer, .navbar, .sidebar').remove();

    // Extract title
    let title =
      $('h1').first().text() ||
      $('title').text() ||
      $('meta[property="og:title"]').attr('content') ||
      '';

    // Extract main content - try various selectors
    let content = '';

    // Try common article containers
    const selectors = [
      'article',
      '[class*="article"], [class*="post-content"], [class*="entry-content"]',
      'main',
      '[role="main"]',
      '.content',
    ];

    for (const selector of selectors) {
      const element = $(selector).first();
      if (element.length > 0) {
        content = element.text();
        break;
      }
    }

    // If still no content, get all paragraphs
    if (!content) {
      const paragraphs = $('p');
      content = paragraphs
        .map((_, el) => $(el).text())
        .get()
        .filter((text) => text.trim().length > 0)
        .join('\n\n');
    }

    // Clean content
    content = cleanTextContent(content);

    return {
      title: title.trim(),
      content: content.trim(),
      url,
      success: !!content,
    };
  } catch (error) {
    Logger.warn(`Error scraping ${url}`, error);
    return {
      title: '',
      content: '',
      url,
      success: false,
    };
  }
};

/**
 * Extract key points from article content
 * @param {string} content - Article content
 * @param {number} numPoints - Number of key points to extract
 * @returns {Array<string>} Key points
 */
const extractKeyPoints = (content, numPoints = 5) => {
  try {
    // Split by paragraphs
    const paragraphs = content
      .split('\n\n')
      .filter((p) => p.trim().length > 50);

    // Get first N paragraphs as key points
    return paragraphs.slice(0, numPoints).map((p) => p.trim());
  } catch (error) {
    Logger.warn('Error extracting key points', error);
    return [];
  }
};

/**
 * Clean text content
 * @param {string} text - Text to clean
 * @returns {string} Cleaned text
 */
const cleanTextContent = (text) => {
  return (
    text
      .replace(/\s+/g, ' ') // Multiple spaces to single space
      .replace(/\n\n+/g, '\n\n') // Multiple newlines to double newline
      .replace(/[\r\t]/g, '') // Remove carriage returns and tabs
      .trim()
  );
};

/**
 * Scrape multiple articles and extract their content
 * @param {Array<Object>} articles - Array of articles with url property
 * @returns {Promise<Array>} Scraped content for each article
 */
const scrapeMultipleArticles = async (articles) => {
  const results = [];

  for (const article of articles) {
    const content = await scrapeArticleContent(article.url);
    results.push(content);
  }

  return results;
};

module.exports = {
  scrapeArticleContent,
  extractKeyPoints,
  cleanTextContent,
  scrapeMultipleArticles,
};
