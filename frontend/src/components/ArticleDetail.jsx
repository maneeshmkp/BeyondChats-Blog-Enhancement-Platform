import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchArticleById, enhanceArticle } from '../services/articleService';

/**
 * Validate if a URL is valid and accessible
 * @param {string} url - URL to validate
 * @returns {boolean} True if URL is valid
 */
const isValidUrl = (url) => {
  try {
    new URL(url);
    return /^https?:\/\/.+\..+/.test(url);
  } catch {
    return false;
  }
};

/**
 * Parse markdown-formatted references into structured data
 * @param {string} refText - Markdown formatted references text
 * @returns {Array} Parsed references
 */
const parseReferences = (refText) => {
  if (!refText || typeof refText !== 'string') return [];

  const lines = refText.split('\n').filter((line) => line.trim());
  const references = [];
  let currentRef = null;

  for (const line of lines) {
    // Skip header lines
    if (line.startsWith('##')) continue;

    // Match markdown link pattern: 1. [Title](url)
    const markdownMatch = line.match(/^\d+\.\s+\[(.+?)\]\((.+?)\)/);
    if (markdownMatch) {
      const [, title, url] = markdownMatch;
      references.push({
        title: title.trim(),
        url: url.trim(),
      });
    }
  }

  return references;
};

/**
 * ArticleDetail Component - Full article view with original vs updated comparison
 */
const ArticleDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [viewMode, setViewMode] = useState('side-by-side'); // 'side-by-side' or 'single'
  
  // ============================================================
  // SINGLE SOURCE OF TRUTH: Enhancement Status
  // Values: 'not_started' | 'in_progress' | 'completed' | 'error'
  // ============================================================
  const [enhancementStatus, setEnhancementStatus] = useState('not_started');
  const [enhanceError, setEnhanceError] = useState(null);

  useEffect(() => {
    const loadArticle = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await fetchArticleById(id);
        setArticle(data);
        
        // Set initial enhancement status based on article data
        // CRITICAL: Only mark as 'completed' if BOTH conditions are true:
        // 1. enhancedContent exists and differs from original
        // 2. isAiEnhanced flag is true
        // This prevents showing 'completed' when only sources exist
        if (data.enhancedContent && 
            data.enhancedContent.trim() && 
            data.enhancedContent !== data.originalContent &&
            data.isAiEnhanced === true) {
          setEnhancementStatus('completed');
        } else if (data.isAiEnhanced === true && data.enhancedContent) {
          // Enhancement was marked but content might be processing
          setEnhancementStatus('in_progress');
        } else {
          setEnhancementStatus('not_started');
        }
      } catch (err) {
        setError(err.message || 'Failed to load article');
      } finally {
        setLoading(false);
      }
    };

    loadArticle();
  }, [id]);

  // Handle article enhancement
  const handleEnhanceArticle = async () => {
    try {
      setEnhancementStatus('in_progress');
      setEnhanceError(null);

      console.log('[ArticleDetail] ========== ENHANCEMENT STARTED ==========');
      console.log('[ArticleDetail] Article ID:', id);
      console.log('[ArticleDetail] Current state:', {
        title: article.title,
        hasOriginalContent: !!article.originalContent,
        originalContentLength: article.originalContent?.length || 0,
        hasEnhancedContent: !!article.enhancedContent,
        enhancedContentLength: article.enhancedContent?.length || 0,
      });

      // CRITICAL: Call API to enhance article
      console.log('[ArticleDetail] Calling POST /api/articles/:id/enhance...');
      const enhancedData = await enhanceArticle(id);
      
      // CRITICAL: Validate response contains actual enhancement data
      console.log('[ArticleDetail] API response received:', {
        title: enhancedData.title,
        hasOriginalContent: !!enhancedData.originalContent,
        originalContentLength: enhancedData.originalContent?.length || 0,
        hasEnhancedContent: !!enhancedData.enhancedContent,
        enhancedContentLength: enhancedData.enhancedContent?.length || 0,
        sourceUrlsCount: enhancedData.sourceUrls?.length || 0,
        hasReferences: !!enhancedData.references,
        isAiEnhanced: enhancedData.isAiEnhanced,
        enhancedAt: enhancedData.enhancedAt,
      });

      // Validate that we actually got enhanced data
      if (!enhancedData.sourceUrls || enhancedData.sourceUrls.length === 0) {
        console.warn('[ArticleDetail] ⚠️  WARNING: Enhancement completed but no sources found');
      }

      if (!enhancedData.enhancedContent) {
        console.warn('[ArticleDetail] ⚠️  WARNING: No AI-enhanced content (LLM was not used or failed)');
      }

      if (!enhancedData.isAiEnhanced && (!enhancedData.sourceUrls || enhancedData.sourceUrls.length === 0)) {
        console.error('[ArticleDetail] ❌ ERROR: Enhancement produced no meaningful results');
        setEnhanceError('Enhancement failed: No sources found and no enhanced content generated. Please try again.');
        setEnhancementStatus('error');
        return;
      }

      // Update state with the enhanced article
      console.log('[ArticleDetail] Updating React state with enhanced article...');
      setArticle(enhancedData);
      
      // Set status to completed since we now have enhanced content
      setEnhancementStatus('completed');

      console.log('[ArticleDetail] ✓ Enhancement successful - UI will re-render');
      console.log('[ArticleDetail] ========== ENHANCEMENT COMPLETE ==========');
    } catch (err) {
      console.error('[ArticleDetail] ========== ENHANCEMENT FAILED ==========');
      console.error('[ArticleDetail] Error type:', err.name);
      console.error('[ArticleDetail] Error message:', err.message);
      
      // Extract meaningful error message from API response
      let errorMessage = err.message || 'Failed to enhance article';
      if (err.response?.data?.message) {
        errorMessage = err.response.data.message;
      }
      
      console.error('[ArticleDetail] Final error message:', errorMessage);
      
      if (err.response?.data) {
        console.error('[ArticleDetail] API response details:', err.response.data);
      }
      
      setEnhanceError(errorMessage);
      setEnhancementStatus('error');
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="animate-pulse space-y-4">
          <div className="h-12 bg-gray-200 rounded w-3/4" />
          <div className="h-6 bg-gray-200 rounded w-1/2" />
          <div className="h-96 bg-gray-200 rounded" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <button
          onClick={() => navigate('/')}
          className="mb-6 px-4 py-2 text-primary-600 hover:text-primary-800 flex items-center space-x-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          <span>Back to Articles</span>
        </button>
        <div className="bg-red-50 border border-red-200 rounded-lg p-6">
          <h3 className="text-red-800 font-semibold mb-2">Error Loading Article</h3>
          <p className="text-red-700">{error}</p>
        </div>
      </div>
    );
  }

  if (!article) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <p className="text-gray-600">Article not found</p>
      </div>
    );
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'Unknown date';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  // Extract original and enhanced content
  const originalContent = article.originalContent || article.content || '';
  const enhancedContent = article.enhancedContent || article.content || '';
  
  console.log('[ArticleDetail] Article loaded:', {
    title: article.title,
    hasOriginalContent: !!article.originalContent,
    hasEnhancedContent: !!article.enhancedContent,
    originalContentLength: originalContent.length,
    enhancedContentLength: enhancedContent.length,
    enhancementStatus,
  });

  // ============================================================
  // SINGLE SOURCE OF TRUTH: Enhancement State Logic
  // ============================================================
  
  // Check if there is actual enhanced content (different from original)
  // CRITICAL: Both conditions must be true to avoid partial enhancement state:
  // 1. enhancedContent must exist and differ from original
  // 2. isAiEnhanced flag must be true
  // This prevents showing "AI-Enhanced" when only sources exist
  const hasEnhancedVersion = article.enhancedContent && 
    article.enhancedContent.trim() && 
    article.enhancedContent !== article.originalContent &&
    article.isAiEnhanced === true;
  
  // Determine display state based on enhancementStatus
  const isEnhancementInProgress = enhancementStatus === 'in_progress';
  const isEnhancementCompleted = enhancementStatus === 'completed' && hasEnhancedVersion;
  const hasEnhancementError = enhancementStatus === 'error';
  
  // Show enhance button only if:
  // - We have original content
  // - Enhancement hasn't been completed yet
  // - No error (allow retry)
  const shouldShowEnhanceButton = article.originalContent && 
    article.originalContent.trim() && 
    !isEnhancementCompleted;

  return (
    <div className="max-w-7xl mx-auto px-md sm:px-lg lg:px-lg py-2xl">
      {/* Back Button - improved typography */}
      <button
        onClick={() => navigate('/')}
        className="mb-2xl px-md py-sm text-primary-600 hover:text-primary-800 flex items-center space-x-md font-semibold transition-colors text-base"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        <span>Back to Articles</span>
      </button>

      {/* Article Header with improved typography and spacing */}
      <div className="mb-3xl pb-lg border-b border-gray-200">
        {/* Status Badges */}
        <div className="flex items-center gap-md mb-lg">
          <span className="inline-block px-md py-sm bg-blue-100 text-blue-800 text-sm font-semibold rounded-full">
            {article.isActive ? 'Published' : 'Draft'}
          </span>
          {isEnhancementCompleted && (
            <span className="inline-block px-md py-sm bg-green-100 text-green-800 text-sm font-semibold rounded-full">
              ✨ AI Enhanced
            </span>
          )}
        </div>

        {/* Title - h1 with optimal reading experience */}
        <h1 className="text-5xl font-bold text-gray-900 mb-lg leading-snug max-readable">
          {article.title}
        </h1>

        {/* Metadata Row */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-md text-base text-gray-600 leading-relaxed">
          {article.author && (
            <>
              <span className="font-semibold text-gray-800">{article.author}</span>
              <span className="hidden sm:inline text-gray-400">•</span>
            </>
          )}
          {article.scrapedAt && (
            <>
              <span>{formatDate(article.scrapedAt)}</span>
              {article.enhancedAt && <span className="hidden sm:inline text-gray-400">•</span>}
            </>
          )}
          {hasEnhancedVersion && article.enhancedAt && (
            <span className="text-green-600 font-medium">✓ Enhanced {formatDate(article.enhancedAt)}</span>
          )}
        </div>
      </div>

      {/* Enhancement Status Messages - Improved UX */}
      {hasEnhancementError && (
        <div className="mb-lg p-lg bg-red-50 border border-red-200 rounded-lg">
          <div className="flex gap-md">
            <svg className="flex-shrink-0 w-5 h-5 text-red-600 mt-sm" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4v.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div className="flex-1">
              <h4 className="text-base font-semibold text-red-900 mb-sm">Enhancement Failed</h4>
              <p className="text-base text-red-800 leading-relaxed">{enhanceError}</p>
            </div>
          </div>
        </div>
      )}

      {isEnhancementCompleted && (
        <div className="mb-lg p-lg bg-green-50 border border-green-200 rounded-lg">
          <div className="flex gap-md">
            <svg className="flex-shrink-0 w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <div className="flex-1">
              <h4 className="text-base font-semibold text-green-900">✓ Enhancement Complete</h4>
              <p className="text-base text-green-800 leading-relaxed mt-sm">
                {article.sourceUrls && article.sourceUrls.length > 0 && 
                  `✓ Found ${article.sourceUrls.length} source${article.sourceUrls.length !== 1 ? 's' : ''} `}
                {article.isAiEnhanced && '✓ AI-enhanced content generated'}
              </p>
            </div>
          </div>
        </div>
      )}

      {isEnhancementInProgress && !hasEnhancementError && (
        <div className="mb-lg p-lg bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex gap-md">
            <svg className="flex-shrink-0 w-5 h-5 text-blue-600 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            <div className="flex-1">
              <h4 className="text-base font-semibold text-blue-900">Enhancement in Progress</h4>
              <p className="text-base text-blue-800 leading-relaxed mt-sm">
                We're enhancing this article. This may take a moment...
              </p>
            </div>
          </div>
        </div>
      )}

      {/* View Mode Toggle & Enhance Button - Improved UX */}
      <div className="mb-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-lg">
        <h2 className="text-2xl font-bold text-gray-900">Article Content</h2>
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-lg w-full sm:w-auto">
          {shouldShowEnhanceButton && (
            <button
              onClick={handleEnhanceArticle}
              disabled={isEnhancementInProgress}
              className="w-full sm:w-auto px-lg py-md bg-gradient-to-r from-purple-600 to-pink-600 text-white text-base font-semibold rounded-lg hover:from-purple-700 hover:to-pink-700 disabled:from-gray-400 disabled:to-gray-400 disabled:cursor-not-allowed transition-all flex items-center justify-center sm:justify-start gap-md"
            >
              {isEnhancementInProgress ? (
                <>
                  <svg className="animate-spin w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  <span>Enhancing...</span>
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  <span>Enhance Article</span>
                </>
              )}
            </button>
          )}
          <div className="flex items-center gap-sm bg-gray-100 rounded-lg p-sm">
            <button
              onClick={() => setViewMode('side-by-side')}
              className={`px-md py-md text-sm font-medium rounded transition-colors ${
                viewMode === 'side-by-side'
                  ? 'bg-white text-primary-600 shadow-sm'
                  : 'text-gray-700 hover:text-gray-900'
              }`}
            >
              Side by Side
            </button>
            <button
              onClick={() => setViewMode('single')}
              className={`px-md py-md text-sm font-medium rounded transition-colors ${
                viewMode === 'single'
                  ? 'bg-white text-primary-600 shadow-sm'
                  : 'text-gray-700 hover:text-gray-900'
              }`}
            >
              Full View
            </button>
          </div>
        </div>
      </div>

      {/* Content Display */}
      {viewMode === 'side-by-side' ? (
        // Side by Side View - Improved readability in narrow columns
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-lg mb-2xl">
          {/* Original Content */}
          <div className="bg-gray-50 rounded-lg p-lg border border-gray-200 overflow-hidden">
            <div className="mb-lg pb-md border-b border-gray-300">
              <h3 className="text-xl font-bold text-gray-900">Original Article</h3>
              <p className="text-base text-gray-600 mt-sm leading-relaxed">As scraped from the web</p>
            </div>
            <div className="space-y-md">
              <div className="article-content">
                {originalContent && originalContent.trim() ? (
                  originalContent.split('\n\n').map((paragraph, idx) => {
                    if (paragraph.startsWith('##')) {
                      return (
                        <h2 key={idx} className="text-lg font-bold text-gray-900 mt-lg mb-md">
                          {paragraph.replace('##', '').trim()}
                        </h2>
                      );
                    }
                    if (paragraph.startsWith('#')) {
                      return (
                        <h1 key={idx} className="text-xl font-bold text-gray-900 mt-lg mb-md">
                          {paragraph.replace('#', '').trim()}
                        </h1>
                      );
                    }
                    return (
                      <p key={idx} className="text-base text-gray-700 leading-relaxed">
                        {paragraph}
                      </p>
                    );
                  })
                ) : (
                  <p className="text-base text-gray-500 italic">No original content available</p>
                )}
              </div>
            </div>
          </div>

          {/* Enhanced Content Panel */}
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg p-lg border-2 border-primary-200 overflow-hidden">
            {/* Header with status */}
            <div className="mb-lg pb-md border-b border-primary-300">
              <div className="flex items-center gap-md mb-md">
                <h3 className="text-xl font-bold text-gray-900">Enhanced Article</h3>
                {isEnhancementCompleted && (
                  <span className="inline-block px-md py-sm bg-green-100 text-green-800 text-sm font-semibold rounded">
                    ✨ AI Enhanced
                  </span>
                )}
              </div>
              {isEnhancementCompleted && (
                <p className="text-base text-gray-700 leading-relaxed">Improved formatting, structure & depth</p>
              )}
            </div>

            {/* Content, Loader, or Placeholder - Based on enhancementStatus */}
            {isEnhancementCompleted ? (
              // Show enhanced content
              <div className="space-y-md">
                <div className="article-content">
                  {enhancedContent.split('\n\n').map((paragraph, idx) => {
                    if (paragraph.startsWith('##')) {
                      return (
                        <h2 key={idx} className="text-lg font-bold text-gray-900 mt-lg mb-md">
                          {paragraph.replace('##', '').trim()}
                        </h2>
                      );
                    }
                    if (paragraph.startsWith('#')) {
                      return (
                        <h1 key={idx} className="text-xl font-bold text-gray-900 mt-lg mb-md">
                          {paragraph.replace('#', '').trim()}
                        </h1>
                      );
                    }
                    return (
                      <p key={idx} className="text-base text-gray-700 leading-relaxed">
                        {paragraph}
                      </p>
                    );
                  })}
                </div>
              </div>
            ) : isEnhancementInProgress ? (
              // Show loader while enhancing
              <div className="py-lg">
                <div className="flex items-center justify-center">
                  <svg className="animate-spin w-8 h-8 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                </div>
                <p className="text-center text-base text-gray-600 mt-md leading-relaxed">
                  Enhancement in progress...
                </p>
              </div>
            ) : (
              // Show placeholder when not started
              <div className="py-lg">
                <div className="flex items-center justify-center h-32">
                  <div className="text-center">
                    <svg className="mx-auto w-12 h-12 text-gray-400 mb-md" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9 5h.01" />
                    </svg>
                    <p className="text-base text-gray-600 leading-relaxed">
                      Click "Enhance Article" to generate AI-improved content
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        // Single Full View - Better typography and readability
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg p-lg md:p-xl border-2 border-primary-200 mb-2xl">
          {/* Header */}
          <div className="mb-xl pb-lg border-b border-primary-300">
            <div className="flex items-center gap-md mb-md">
              <h3 className="text-2xl font-bold text-gray-900">
                {isEnhancementCompleted ? 'Enhanced' : 'Original'} Article
              </h3>
              {isEnhancementCompleted && (
                <span className="inline-block px-md py-sm bg-green-100 text-green-800 text-sm font-semibold rounded">
                  ✨ AI Enhanced
                </span>
              )}
            </div>
            {isEnhancementCompleted && (
              <p className="text-base text-gray-700 leading-relaxed">
                This article has been enhanced using AI for better formatting, structure, and content depth.
              </p>
            )}
          </div>

          {/* Content, Loader, or Placeholder - Based on enhancementStatus */}
          {isEnhancementCompleted ? (
            // Show enhanced content
            <div className="space-y-md">
              <div className="article-content max-readable">
                {enhancedContent.split('\n\n').map((paragraph, idx) => {
                  if (paragraph.startsWith('###')) {
                    return (
                      <h3 key={idx} className="text-lg font-bold text-gray-900 mt-lg mb-md">
                        {paragraph.replace('###', '').trim()}
                      </h3>
                    );
                  }
                  if (paragraph.startsWith('##')) {
                    return (
                      <h2 key={idx} className="text-xl font-bold text-gray-900 mt-xl mb-lg">
                        {paragraph.replace('##', '').trim()}
                      </h2>
                    );
                  }
                  if (paragraph.startsWith('#')) {
                    return (
                      <h1 key={idx} className="text-2xl font-bold text-gray-900 mt-xl mb-lg">
                        {paragraph.replace('#', '').trim()}
                      </h1>
                    );
                  }
                  return (
                    <p key={idx} className="text-base text-gray-700 leading-relaxed">
                      {paragraph}
                    </p>
                  );
                })}
              </div>
            </div>
          ) : isEnhancementInProgress ? (
            // Show loader while enhancing
            <div className="py-xl text-center">
              <svg className="mx-auto w-12 h-12 text-primary-400 mb-md animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              <p className="text-base text-gray-600 leading-relaxed">
                Enhancement in progress... Please wait.
              </p>
            </div>
          ) : (
            // Show original article when not enhanced
            <div className="space-y-md">
              <div className="article-content max-readable">
                {originalContent.split('\n\n').map((paragraph, idx) => {
                  if (paragraph.startsWith('###')) {
                    return (
                      <h3 key={idx} className="text-lg font-bold text-gray-900 mt-lg mb-md">
                        {paragraph.replace('###', '').trim()}
                      </h3>
                    );
                  }
                  if (paragraph.startsWith('##')) {
                    return (
                      <h2 key={idx} className="text-xl font-bold text-gray-900 mt-xl mb-lg">
                        {paragraph.replace('##', '').trim()}
                      </h2>
                    );
                  }
                  if (paragraph.startsWith('#')) {
                    return (
                      <h1 key={idx} className="text-2xl font-bold text-gray-900 mt-xl mb-lg">
                        {paragraph.replace('#', '').trim()}
                      </h1>
                    );
                  }
                  return (
                    <p key={idx} className="text-base text-gray-700 leading-relaxed">
                      {paragraph}
                    </p>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* References Section - AI-used sources */}
      {article.references && article.references.length > 0 && (() => {
        const refs = parseReferences(article.references);
        // Get unique URLs from references
        const refUrls = new Set(refs.map(r => r.url));
        
        return refs.length > 0 ? (
          <div className="bg-blue-50 rounded-lg p-lg mb-2xl border border-blue-200">
            <h3 className="text-lg font-bold text-gray-900 mb-lg flex items-center gap-md">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              <span>AI-Enhanced Sources</span>
            </h3>
            <p className="text-base text-gray-700 leading-relaxed mb-lg">
              Sources used to enhance and enrich this article:
            </p>
            <div className="space-y-md">
              {refs.map((ref, idx) => (
                <a
                  key={idx}
                  href={ref.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-md p-md bg-white rounded-lg border border-blue-200 hover:border-blue-400 hover:shadow-md transition-all group"
                >
                  <div className="flex-shrink-0 pt-sm">
                    <svg className="w-5 h-5 text-blue-600 group-hover:text-blue-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-base font-semibold text-gray-900 group-hover:text-primary-600 break-words leading-relaxed">
                      {ref.title}
                    </h4>
                    <p className="text-sm text-gray-600 mt-sm break-all group-hover:text-primary-600 leading-relaxed">
                      {ref.url}
                    </p>
                  </div>
                  <div className="flex-shrink-0">
                    <svg className="w-4 h-4 text-gray-400 group-hover:text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                  </div>
                </a>
              ))}
            </div>
          </div>
        ) : null;
      })()}

      {/* Source URLs Section - Scraped sources, avoiding duplicates */}
      {article.sourceUrls && article.sourceUrls.length > 0 && (() => {
        // Get reference URLs to avoid duplicates
        const refUrls = article.references 
          ? new Set(parseReferences(article.references).map(r => r.url))
          : new Set();
        
        // Filter out sources that are already in references
        const uniqueSources = article.sourceUrls.filter(
          source => !refUrls.has(source.url)
        );
        
        return uniqueSources.length > 0 ? (
          <div className="bg-green-50 rounded-lg p-lg mb-2xl border border-green-200">
            <h3 className="text-lg font-bold text-gray-900 mb-lg flex items-center gap-md">
              <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
              <span>Related Reading</span>
            </h3>
            <p className="text-base text-gray-700 leading-relaxed mb-lg">
              Additional resources related to this topic:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-md">
              {uniqueSources.map((source, idx) => (
                <div
                  key={idx}
                  className={`p-md rounded-lg border-2 ${
                    source.isValid
                      ? 'bg-white border-green-300 hover:border-green-500'
                      : 'bg-red-50 border-red-300'
                  }`}
                >
                  <div className="flex items-start justify-between mb-sm gap-md">
                    <h4 className="font-semibold text-gray-900 text-base flex-1 break-words leading-relaxed">
                      {source.title}
                    </h4>
                    <div className="flex-shrink-0">
                      {source.isValid ? (
                        <span className="inline-flex items-center px-md py-sm rounded-full text-sm font-medium bg-green-100 text-green-800">
                          ✓ Valid
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-md py-sm rounded-full text-sm font-medium bg-red-100 text-red-800">
                          ✗ N/A
                        </span>
                      )}
                    </div>
                  </div>
                  {source.snippet && (
                    <p className="text-base text-gray-600 mb-md line-clamp-2 leading-relaxed">
                      {source.snippet}
                    </p>
                  )}
                  {source.url && (
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-base text-primary-600 hover:text-primary-800 hover:underline break-all inline-flex items-center gap-sm"
                    >
                      <span>View Source</span>
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        ) : null;
      })()}

      {/* Article Metadata */}
      <div className="bg-gray-50 rounded-lg p-lg border border-gray-200">
        <h3 className="text-lg font-bold text-gray-900 mb-lg">Article Details</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-lg">
          <div>
            <p className="text-base text-gray-600 font-medium">Source URL</p>
            {isValidUrl(article.originalUrl) ? (
              <a
                href={article.originalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary-600 hover:text-primary-800 hover:underline break-all text-base mt-sm inline-flex items-center gap-sm"
              >
                <span>{article.originalUrl}</span>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
              </a>
            ) : (
              <div className="mt-md p-md bg-red-50 border border-red-200 rounded-lg">
                <p className="text-base text-red-700 font-medium mb-sm">URL not accessible</p>
                <p className="text-sm text-red-600 break-all">
                  {article.originalUrl}
                </p>
                <p className="text-sm text-red-600 mt-sm">
                  This URL may no longer be valid or accessible.
                </p>
              </div>
            )}
          </div>
          {article.slug && (
            <div>
              <p className="text-base text-gray-600 font-medium">Slug</p>
              <p className="text-gray-900 text-base mt-sm">{article.slug}</p>
            </div>
          )}
          {article.author && (
            <div>
              <p className="text-base text-gray-600 font-medium">Author</p>
              <p className="text-gray-900 text-base mt-sm">{article.author}</p>
            </div>
          )}
          <div>
            <p className="text-base text-gray-600 font-medium">Status</p>
            <p className="text-gray-900 text-base mt-sm">
              {article.isActive ? 'Published' : 'Draft'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ArticleDetail;
