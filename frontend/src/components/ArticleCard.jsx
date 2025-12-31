import React from 'react';
import { Link } from 'react-router-dom';

/**
 * ArticleCard Component - Displays article preview with improved typography
 * Shows article title, excerpt, metadata with consistent spacing
 */
const ArticleCard = ({ article }) => {
  const formatDate = (dateString) => {
    if (!dateString) return 'Unknown date';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const truncateText = (text, maxLength = 150) => {
    if (!text) return '';
    return text.length > maxLength ? `${text.substring(0, maxLength)}...` : text;
  };

  return (
    <Link to={`/article/${article._id}`}>
      <div className="h-full bg-white rounded-lg shadow-md hover:shadow-lg hover:scale-105 transition-all duration-300 overflow-hidden cursor-pointer border border-gray-200">
        {/* Card Header with improved spacing */}
        <div className="p-lg">
          {/* Status Badge Row */}
          <div className="flex items-center justify-between mb-md">
            <span className="inline-block px-md py-sm bg-green-100 text-green-800 text-xs font-semibold rounded-full">
              Published
            </span>
            {article.isAiEnhanced ? (
              <span className="inline-block px-md py-sm bg-gradient-to-r from-purple-100 to-pink-100 text-purple-800 text-xs font-semibold rounded-full">
                AI-Enhanced ✨
              </span>
            ) : article.sourceUrls && article.sourceUrls.length > 0 ? (
              <span className="inline-block px-md py-sm bg-blue-100 text-blue-800 text-xs font-semibold rounded-full">
                Enhanced 🔍
              </span>
            ) : (
              <span className="text-xs text-gray-400 font-medium">
                Original
              </span>
            )}
          </div>

          {/* Title with proper typography */}
          <h2 className="text-lg font-bold text-gray-900 mb-md line-clamp-2 hover:text-primary-600 leading-snug">
            {article.title}
          </h2>

          {/* Excerpt with improved readability */}
          <p className="text-base text-gray-700 leading-relaxed line-clamp-3 mb-lg">
            {truncateText(article.enhancedContent || article.content, 150)}
          </p>

          {/* Metadata Section with spacing */}
          <div className="flex items-center justify-between pt-md border-t border-gray-200">
            <div className="text-sm text-gray-600 font-medium leading-normal">
              {article.author && (
                <span className="font-semibold text-gray-800">{article.author}</span>
              )}
              {article.author && article.scrapedAt && <span> • </span>}
              {article.scrapedAt && (
                <span className="text-gray-600">{formatDate(article.scrapedAt)}</span>
              )}
            </div>
            <svg
              className="w-5 h-5 text-primary-600 flex-shrink-0"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            </svg>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default ArticleCard;
