import React, { useState } from 'react';
import { useArticles } from '../hooks/useArticles';
import ArticleCard from './ArticleCard';

/**
 * ArticleList Component - Displays all articles with improved typography
 * Pagination with consistent spacing and readable text
 */
const ArticleList = () => {
  const [page, setPage] = useState(1);
  const [limit] = useState(12);

  const { articles, pagination, loading, error } = useArticles({
    page,
    limit,
    active: true,
  });

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-md sm:px-lg lg:px-lg py-2xl">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-lg">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-gray-200 rounded-lg h-64 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-md sm:px-lg lg:px-lg py-2xl">
        <div className="bg-red-50 border border-red-200 rounded-lg p-lg">
          <h3 className="text-lg font-semibold text-red-900 mb-md">
            Error Loading Articles
          </h3>
          <p className="text-base text-red-800 leading-relaxed">
            {error}
          </p>
        </div>
      </div>
    );
  }

  if (articles.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-md sm:px-lg lg:px-lg py-2xl">
        <div className="text-center">
          <svg
            className="mx-auto h-16 w-16 text-gray-400 mb-lg"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M12 6.253v13m0-13C6.5 6.253 2 10.998 2 17c0 5.522 3.978 10 10 10s10-4.478 10-10c0-6.002-4.5-10.747-10-10.747z"
            />
          </svg>
          <h3 className="text-2xl font-bold text-gray-900 mb-md">
            No articles yet
          </h3>
          <p className="text-lg text-gray-600 leading-relaxed max-w-xl mx-auto">
            Articles will appear here once they are scraped and enhanced.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-md sm:px-lg lg:px-lg py-2xl">
      {/* Title Section with improved typography and spacing */}
      <div className="mb-3xl">
        <h1 className="heading-page mb-md">
          Articles Intelligence Platform
        </h1>
        <p className="text-xl text-gray-600 max-w-readable leading-relaxed">
          Explore our collection of AI-enhanced articles. Each article has been
          optimized for better formatting, deeper content, and improved structure.
        </p>
      </div>

      {/* Articles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
        {articles.map((article) => (
          <ArticleCard key={article._id} article={article} />
        ))}
      </div>

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="flex items-center justify-center space-x-2 mt-12">
          <button
            onClick={() => setPage(Math.max(1, page - 1))}
            disabled={page === 1}
            className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Previous
          </button>

          <div className="flex space-x-1">
            {[...Array(pagination.pages)].map((_, i) => {
              const pageNum = i + 1;
              return (
                <button
                  key={pageNum}
                  onClick={() => setPage(pageNum)}
                  className={`px-3 py-2 rounded-lg transition-colors ${
                    page === pageNum
                      ? 'bg-primary-600 text-white'
                      : 'border border-gray-300 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {pageNum}
                </button>
              );
            })}
          </div>

          <button
            onClick={() => setPage(Math.min(pagination.pages, page + 1))}
            disabled={page === pagination.pages}
            className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Next
          </button>
        </div>
      )}

      {/* Stats */}
      <div className="mt-12 text-center text-gray-600 text-sm">
        <p>
          Showing {articles.length} of {pagination.total} articles
          {pagination.pages > 1 && ` (Page ${page} of ${pagination.pages})`}
        </p>
      </div>
    </div>
  );
};

export default ArticleList;
