import { useState, useEffect } from 'react';
import { fetchArticles } from '../services/articleService';

/**
 * Hook to fetch articles from backend
 * @param {Object} params - Query parameters
 * @returns {Object} Articles data, loading state, and error
 */
export const useArticles = (params = {}) => {
  const [articles, setArticles] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadArticles = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await fetchArticles(params);
        setArticles(data.articles || []);
        setPagination(data.pagination || {});
      } catch (err) {
        setError(err.message || 'Failed to fetch articles');
      } finally {
        setLoading(false);
      }
    };

    loadArticles();
  }, [JSON.stringify(params)]);

  return { articles, pagination, loading, error };
};
