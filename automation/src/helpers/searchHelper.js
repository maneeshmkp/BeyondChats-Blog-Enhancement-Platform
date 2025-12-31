const axios = require('axios');
const Logger = require('../utils/logger');
const { retryWithBackoff, sleep } = require('../utils/helpers');

/**
 * Search Google for articles related to a topic
 * @param {string} query - Search query
 * @param {number} numResults - Number of results to return
 * @returns {Promise<Array>} Search results
 */
const googleSearch = async (query, numResults = 5) => {
  try {
    Logger.debug(`Searching Google for: ${query}`);

    // Using a free Google Custom Search API approach
    // For production, you may want to use serpapi or similar service
    const response = await retryWithBackoff(
      () =>
        axios.get('https://www.googleapis.com/customsearch/v1', {
          params: {
            q: query,
            key: process.env.GOOGLE_API_KEY,
            cx: process.env.GOOGLE_SEARCH_ENGINE_ID,
            num: Math.min(numResults, 10),
            safe: 'active',
          },
          timeout: 15000,
        }),
      2,
      2000
    );

    const results = response.data.items || [];

    return results.map((item) => ({
      title: item.title,
      url: item.link,
      snippet: item.snippet,
    }));
  } catch (error) {
    Logger.warn(`Google search failed for query: ${query}`, error);
    return [];
  }
};

/**
 * Search using alternative method (SerpAPI) - more reliable
 * @param {string} query - Search query
 * @param {number} numResults - Number of results to return
 * @returns {Promise<Array>} Search results
 */
const googleSearchViaSerp = async (query, numResults = 5) => {
  try {
    Logger.debug(`Searching via SerpAPI for: ${query}`);

    // Using SerpAPI for more reliable search results
    const response = await retryWithBackoff(
      () =>
        axios.get('https://serpapi.com/search', {
          params: {
            q: query,
            api_key: process.env.SERP_API_KEY,
            num: numResults,
            engine: 'google',
          },
          timeout: 15000,
        }),
      2,
      2000
    );

    const results = response.data.organic_results || [];

    return results.slice(0, numResults).map((item) => ({
      title: item.title,
      url: item.link,
      snippet: item.snippet,
    }));
  } catch (error) {
    Logger.warn(`SerpAPI search failed for query: ${query}`, error);
    return [];
  }
};

/**
 * Extract top external article links from search results
 * @param {string} articleTitle - Original article title
 * @param {string} excludeUrl - URL to exclude (original article URL)
 * @param {number} count - Number of links to extract
 * @returns {Promise<Array>} Top external article links
 */
const getTopExternalLinks = async (articleTitle, excludeUrl = '', count = 2) => {
  try {
    Logger.info(`Fetching top ${count} external links for: "${articleTitle}"`);

    // Search with article title
    const searchResults = await googleSearch(articleTitle, 10);

    // Filter results: exclude original URL and get only articles/blogs
    const filteredResults = searchResults
      .filter(
        (result) =>
          !result.url.toLowerCase().includes(excludeUrl.toLowerCase()) &&
          !result.url.includes('youtube.com') &&
          !result.url.includes('twitter.com') &&
          !result.url.includes('instagram.com') &&
          !result.url.includes('facebook.com')
      )
      .slice(0, count);

    Logger.debug(`Found ${filteredResults.length} external links`);

    return filteredResults;
  } catch (error) {
    Logger.error('Error getting top external links', error);
    return [];
  }
};

module.exports = {
  googleSearch,
  googleSearchViaSerp,
  getTopExternalLinks,
};
