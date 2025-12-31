const axios = require('axios');
const cheerio = require('cheerio');
const slug = require('slug');
const AppError = require('../utils/AppError');

/**
 * Scraping service for fetching articles from BeyondChats blog
 */
class ScrapingService {
  /**
   * Get the last page number from the blog pagination
   * @param {string} baseUrl - The base blog URL
   * @returns {Promise<number>} The last page number
   */
  static async getLastPageNumber(baseUrl = 'https://beyondchats.com/blogs/') {
    try {
      const response = await axios.get(baseUrl, {
        timeout: 10000,
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        },
      });

      const $ = cheerio.load(response.data);
      
      // Look for pagination links
      const paginationLinks = $('a[href*="/page/"]');
      let lastPage = 1;

      paginationLinks.each((index, element) => {
        const href = $(element).attr('href');
        const match = href.match(/\/page\/(\d+)/);
        if (match) {
          const pageNum = parseInt(match[1], 10);
          if (pageNum > lastPage) {
            lastPage = pageNum;
          }
        }
      });

      return lastPage;
    } catch (error) {
      console.error('Error getting last page number:', error.message);
      return 1; // Default to page 1 if error occurs
    }
  }

  /**
   * Scrape articles from the blog
   * @param {string} url - The URL to scrape
   * @param {number} maxArticles - Maximum number of articles to scrape
   * @param {number} page - Page number to scrape (default: 1)
   * @returns {Promise<Array>} Array of scraped articles
   */
  static async scrapeArticles(url, maxArticles = 5, page = 1) {
    try {
      // Add page parameter to URL if page > 1
      const scrapeUrl = page > 1 ? `${url}page/${page}/` : url;
      
      const response = await axios.get(scrapeUrl, {
        timeout: 10000,
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        },
      });

      const $ = cheerio.load(response.data);
      const articles = [];

      // Parse article cards - adjust selector based on actual HTML structure
      const articleElements = $('article, [class*="blog-card"], [class*="post"]').slice(
        0,
        maxArticles
      );

      if (articleElements.length === 0) {
        throw new AppError(
          `No articles found on page ${page}. Please verify the HTML structure.`,
          404
        );
      }

      articleElements.each((index, element) => {
        try {
          const $element = $(element);

          // Extract title
          const title =
            $element.find('h2, h3, [class*="title"]').text().trim() ||
            $element.find('a').attr('title') ||
            '';

          // Extract content/excerpt
          const content =
            $element.find('p, [class*="excerpt"], [class*="content"]').text().trim() ||
            '';

          // Extract URL
          const originalUrl = $element.find('a').attr('href') || '';

          // Create slug from title
          const articleSlug = title ? slug(title, { lower: true }) : '';

          if (title && content && originalUrl) {
            articles.push({
              title,
              originalContent: content,
              content: content,
              enhancedContent: null,
              originalUrl: this.normalizeUrl(originalUrl),
              slug: articleSlug,
              scrapedAt: new Date(),
            });
          }
        } catch (error) {
          console.warn(`Error parsing article element at index ${index}:`, error.message);
        }
      });

      if (articles.length === 0) {
        throw new AppError(
          'Could not extract article data from the page. Please check the page structure.',
          400
        );
      }

      return articles;
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }

      if (error.code === 'ENOTFOUND') {
        throw new AppError('Unable to reach the website. Please check the URL.', 503);
      }

      if (error.code === 'ECONNABORTED') {
        throw new AppError('Request timeout while fetching articles.', 504);
      }

      throw new AppError(
        `Error scraping articles: ${error.message}`,
        500
      );
    }
  }

  /**
   * Normalize URL to absolute format
   * @param {string} url - The URL to normalize
   * @param {string} baseUrl - The base URL
   * @returns {string} Normalized URL
   */
  static normalizeUrl(url, baseUrl = 'https://beyondchats.com') {
    if (!url) return '';

    // If URL is already absolute
    if (url.startsWith('http://') || url.startsWith('https://')) {
      return url;
    }

    // If URL is protocol-relative
    if (url.startsWith('//')) {
      return `https:${url}`;
    }

    // If URL is relative
    if (url.startsWith('/')) {
      return `${baseUrl}${url}`;
    }

    return `${baseUrl}/${url}`;
  }

  /**
   * Clean and sanitize article content
   * @param {string} content - The content to clean
   * @returns {string} Cleaned content
   */
  static cleanContent(content) {
    if (!content) return '';

    return (
      content
        .replace(/\s+/g, ' ') // Replace multiple spaces with single space
        .replace(/\n+/g, '\n') // Replace multiple newlines with single newline
        .trim()
    );
  }
}

module.exports = ScrapingService;
