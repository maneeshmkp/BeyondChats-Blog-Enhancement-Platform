import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Fetch all articles with pagination
 * @param {Object} params - Query parameters
 * @returns {Promise<Object>} Articles data with pagination info
 */
export const fetchArticles = async (params = {}) => {
  try {
    const response = await apiClient.get('/articles', { params });
    return response.data.data;
  } catch (error) {
    console.error('Error fetching articles:', error);
    throw error;
  }
};

/**
 * Fetch single article by ID
 * @param {string} id - Article ID
 * @returns {Promise<Object>} Article data
 */
export const fetchArticleById = async (id) => {
  try {
    const response = await apiClient.get(`/articles/${id}`);
    return response.data.data;
  } catch (error) {
    console.error(`Error fetching article ${id}:`, error);
    throw error;
  }
};

/**
 * Update article
 * @param {string} id - Article ID
 * @param {Object} data - Updated article data
 * @returns {Promise<Object>} Updated article
 */
export const updateArticle = async (id, data) => {
  try {
    const response = await apiClient.put(`/articles/${id}`, data);
    return response.data.data;
  } catch (error) {
    console.error(`Error updating article ${id}:`, error);
    throw error;
  }
};

/**
 * Delete article
 * @param {string} id - Article ID
 * @returns {Promise<void>}
 */
export const deleteArticle = async (id) => {
  try {
    await apiClient.delete(`/articles/${id}`);
  } catch (error) {
    console.error(`Error deleting article ${id}:`, error);
    throw error;
  }
};

/**
 * Enhance article with Phase-2 features
 * @param {string} id - Article ID
 * @returns {Promise<Object>} Enhanced article
 */
export const enhanceArticle = async (id) => {
  try {
    const response = await apiClient.post(`/articles/${id}/enhance`);
    return response.data.data;
  } catch (error) {
    console.error(`Error enhancing article ${id}:`, error);
    throw error;
  }
};

/**
 * Fetch health status
 * @returns {Promise<Object>} Health status
 */
export const fetchHealthStatus = async () => {
  try {
    const response = await apiClient.get('/health');
    return response.data;
  } catch (error) {
    console.error('Error fetching health status:', error);
    throw error;
  }
};

export default apiClient;
