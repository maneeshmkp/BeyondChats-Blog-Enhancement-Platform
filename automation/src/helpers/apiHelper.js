const axios = require('axios');
const config = require('../config');
const Logger = require('../utils/logger');

/**
 * Fetch articles from backend API
 * @param {Object} options - Query options
 * @returns {Promise<Array>} List of articles
 */
const fetchArticles = async (options = {}) => {
  try {
    const { page = 1, limit = config.maxArticlesPerRun, isActive = true } = options;

    const response = await axios.get(`${config.backendApiUrl}/articles`, {
      params: {
        page,
        limit,
        active: isActive,
      },
      timeout: config.requestTimeout,
    });

    if (response.data.success && response.data.data) {
      return response.data.data.articles || [];
    }

    return [];
  } catch (error) {
    Logger.error('Error fetching articles from backend', error);
    throw error;
  }
};

/**
 * Fetch single article by ID
 * @param {string} articleId - Article ID
 * @returns {Promise<Object>} Article object
 */
const fetchArticleById = async (articleId) => {
  try {
    const response = await axios.get(`${config.backendApiUrl}/articles/${articleId}`, {
      timeout: config.requestTimeout,
    });

    if (response.data.success && response.data.data) {
      return response.data.data;
    }

    return null;
  } catch (error) {
    Logger.error(`Error fetching article ${articleId}`, error);
    throw error;
  }
};

/**
 * Update article in backend API
 * @param {string} articleId - Article ID
 * @param {Object} updateData - Data to update
 * @returns {Promise<Object>} Updated article
 */
const updateArticle = async (articleId, updateData) => {
  try {
    const response = await axios.put(
      `${config.backendApiUrl}/articles/${articleId}`,
      updateData,
      {
        timeout: config.requestTimeout,
      }
    );

    if (response.data.success && response.data.data) {
      Logger.success(`Article ${articleId} updated successfully`);
      return response.data.data;
    }

    throw new Error('Invalid response from backend');
  } catch (error) {
    Logger.error(`Error updating article ${articleId}`, error);
    throw error;
  }
};

module.exports = {
  fetchArticles,
  fetchArticleById,
  updateArticle,
};
