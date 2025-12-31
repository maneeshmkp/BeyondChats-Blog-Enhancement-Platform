const Article = require('../models/Article');
const AppError = require('../utils/AppError');
const ScrapingService = require('./ScrapingService');
const EnhancementService = require('./EnhancementService');

/**
 * Article service - Business logic for article operations
 */
class ArticleService {
  /**
   * Create a new article
   * @param {Object} articleData - Article data
   * @returns {Promise<Object>} Created article
   */
  static async createArticle(articleData) {
    try {
      const article = new Article(articleData);
      await article.save();
      return article;
    } catch (error) {
      if (error.code === 11000) {
        throw new AppError('An article with this URL already exists', 409);
      }

      if (error.name === 'ValidationError') {
        const message = Object.values(error.errors)
          .map((err) => err.message)
          .join(', ');
        throw new AppError(message, 400);
      }

      throw new AppError(error.message, 500);
    }
  }

  /**
   * Get all articles with pagination
   * @param {Object} options - Query options (page, limit, filter)
   * @returns {Promise<Object>} Articles and pagination info
   */
  static async getArticles(options = {}) {
    try {
      const {
        page = 1,
        limit = 10,
        isActive = true,
      } = options;

      const skip = (page - 1) * limit;

      const query = isActive !== undefined ? { isActive } : {};

      const articles = await Article.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean();

      const total = await Article.countDocuments(query);

      return {
        articles,
        pagination: {
          total,
          page,
          limit,
          pages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      throw new AppError(`Error fetching articles: ${error.message}`, 500);
    }
  }

  /**
   * Get article by ID
   * @param {string} id - Article ID
   * @returns {Promise<Object>} Article document
   */
  static async getArticleById(id) {
    try {
      const article = await Article.findById(id);

      if (!article) {
        throw new AppError('Article not found', 404);
      }

      return article;
    } catch (error) {
      if (error.name === 'CastError') {
        throw new AppError('Invalid article ID format', 400);
      }

      if (error instanceof AppError) {
        throw error;
      }

      throw new AppError(error.message, 500);
    }
  }

  /**
   * Get article by slug
   * @param {string} slug - Article slug
   * @returns {Promise<Object>} Article document
   */
  static async getArticleBySlug(slug) {
    try {
      const article = await Article.findOne({ slug });

      if (!article) {
        throw new AppError('Article not found', 404);
      }

      return article;
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }

      throw new AppError(error.message, 500);
    }
  }

  /**
   * Update article
   * @param {string} id - Article ID
   * @param {Object} updateData - Data to update
   * @returns {Promise<Object>} Updated article
   */
  static async updateArticle(id, updateData) {
    try {
      const article = await Article.findByIdAndUpdate(
        id,
        updateData,
        {
          new: true,
          runValidators: true,
        }
      );

      if (!article) {
        throw new AppError('Article not found', 404);
      }

      return article;
    } catch (error) {
      if (error.name === 'CastError') {
        throw new AppError('Invalid article ID format', 400);
      }

      if (error.code === 11000) {
        throw new AppError('An article with this URL already exists', 409);
      }

      if (error.name === 'ValidationError') {
        const message = Object.values(error.errors)
          .map((err) => err.message)
          .join(', ');
        throw new AppError(message, 400);
      }

      if (error instanceof AppError) {
        throw error;
      }

      throw new AppError(error.message, 500);
    }
  }

  /**
   * Delete article
   * @param {string} id - Article ID
   * @returns {Promise<void>}
   */
  static async deleteArticle(id) {
    try {
      const article = await Article.findByIdAndDelete(id);

      if (!article) {
        throw new AppError('Article not found', 404);
      }
    } catch (error) {
      if (error.name === 'CastError') {
        throw new AppError('Invalid article ID format', 400);
      }

      if (error instanceof AppError) {
        throw error;
      }

      throw new AppError(error.message, 500);
    }
  }

  /**
   * Soft delete article (mark as inactive)
   * @param {string} id - Article ID
   * @returns {Promise<Object>} Updated article
   */
  static async softDeleteArticle(id) {
    return this.updateArticle(id, { isActive: false });
  }

  /**
   * Scrape and store articles
   * @param {string} url - URL to scrape
   * @param {number} maxArticles - Maximum articles to scrape
   * @returns {Promise<Object>} Result with success/failure counts
   */
  static async scrapeAndStoreArticles(url, maxArticles = 5) {
    try {
      const scrapedArticles = await ScrapingService.scrapeArticles(url, maxArticles);

      const result = {
        total: scrapedArticles.length,
        created: 0,
        failed: 0,
        errors: [],
      };

      for (const articleData of scrapedArticles) {
        try {
          // Clean content
          articleData.content = ScrapingService.cleanContent(articleData.content);

          // Try to create article
          await this.createArticle(articleData);
          result.created += 1;
        } catch (error) {
          result.failed += 1;
          result.errors.push({
            title: articleData.title,
            error: error.message,
          });
        }
      }

      return result;
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }

      throw new AppError(`Error scraping articles: ${error.message}`, 500);
    }
  }

  /**
   * Scrape articles from the last page and store them
   * @param {string} baseUrl - Base URL to scrape from
   * @param {number} maxArticles - Maximum articles to scrape from last page
   * @returns {Promise<Object>} Result with success/failure counts and page info
   */
  static async scrapeLastPageArticles(baseUrl = 'https://beyondchats.com/blogs/', maxArticles = 5) {
    try {
      // Get the last page number
      const lastPageNumber = await ScrapingService.getLastPageNumber(baseUrl);

      // Scrape articles from the last page
      const scrapedArticles = await ScrapingService.scrapeArticles(
        baseUrl,
        maxArticles,
        lastPageNumber
      );

      const result = {
        pageNumber: lastPageNumber,
        total: scrapedArticles.length,
        created: 0,
        failed: 0,
        errors: [],
        articles: [],
      };

      for (const articleData of scrapedArticles) {
        try {
          // Clean content
          articleData.content = ScrapingService.cleanContent(articleData.content);
          articleData.originalContent = ScrapingService.cleanContent(articleData.originalContent);

          // Try to create article
          const article = await this.createArticle(articleData);
          result.created += 1;
          result.articles.push({
            id: article._id,
            title: article.title,
            slug: article.slug,
            originalUrl: article.originalUrl,
          });
        } catch (error) {
          result.failed += 1;
          result.errors.push({
            title: articleData.title,
            error: error.message,
          });
        }
      }

      return result;
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }

      throw new AppError(`Error scraping last page articles: ${error.message}`, 500);
    }
  }

  /**
   * Enhance article with Phase-2 features (Google search, scraping, LLM rewriting)
   * @param {string} id - Article ID
   * @returns {Promise<Object>} Enhanced article
   */
  static async enhanceArticle(id) {
    try {
      console.log(`\n${'═'.repeat(70)}`);
      console.log(`[ArticleService] 🚀 ENHANCEMENT REQUEST RECEIVED`);
      console.log(`${'═'.repeat(70)}`);
      console.log(`[ArticleService] Article ID: ${id}`);

      // Get article
      const article = await this.getArticleById(id);

      if (!article) {
        console.error(`[ArticleService] ❌ Article not found: ${id}`);
        throw new AppError('Article not found', 404);
      }

      console.log(`[ArticleService] ✓ Article found: "${article.title}"`);
      
      // CRITICAL: Validate originalContent exists and is not empty
      if (!article.originalContent || article.originalContent.trim().length === 0) {
        console.error(`[ArticleService] ❌ VALIDATION FAILED: originalContent is empty or missing`);
        throw new AppError(
          'Cannot enhance article: Original content is missing or empty. Please scrape the article content first.',
          400
        );
      }

      console.log(`[ArticleService] ✓ Original content validated: ${article.originalContent.length} chars`);
      console.log(`${'-'.repeat(70)}`);

      // Run enhancement service
      console.log(`[ArticleService] Calling EnhancementService...`);
      const enhancementResult = await EnhancementService.enhanceArticle(
        article.title,
        article.originalContent,
        article.originalUrl
      );

      console.log(`${'-'.repeat(70)}`);
      console.log(`[ArticleService] Enhancement service returned:`);
      console.log(`  • sourceUrls: ${enhancementResult.sourceUrls?.length || 0}`);
      console.log(`  • enhancedContent: ${enhancementResult.enhancedContent ? enhancementResult.enhancedContent.length + ' chars' : 'null'}`);
      console.log(`  • references: ${enhancementResult.references ? 'yes' : 'no'}`);

      // Check if we got any results at all
      const hasEnhancedContent = !!enhancementResult.enhancedContent;
      const hasSources = enhancementResult.sourceUrls && enhancementResult.sourceUrls.length > 0;
      
      console.log(`[ArticleService] Enhancement results: Content=${hasEnhancedContent}, Sources=${hasSources}`);

      // Allow success if we have EITHER enhanced content OR sources
      if (!hasEnhancedContent && !hasSources) {
        console.error(`[ArticleService] ❌ VALIDATION FAILED: No enhanced content AND no sources found`);
        console.error(`[ArticleService] ⚠️  This means:`);
        console.error(`[ArticleService]    - External article search failed (SERP API issue?)`);
        console.error(`[ArticleService]    - OpenAI API returned empty content`);
        console.error(`[ArticleService]    - Verify: OpenAI key valid? SERP key valid? Network OK?`);
        throw new AppError(
          'Article enhancement failed: Both external sources and AI enhancement failed. This usually means API key is invalid or network connection failed. Please check your API keys in .env and verify you have internet connection.',
          500
        );
      }
      
      // If we get here, we have at least ONE success (content OR sources)
      if (hasEnhancedContent) {
        console.log(`[ArticleService] ✓ AI-generated enhanced content available`);
      } else {
        console.log(`[ArticleService] ℹ️  No AI-generated content, but found external sources`);
      }
      
      if (hasSources) {
        console.log(`[ArticleService] ✓ Found ${enhancementResult.sourceUrls.length} external sources`);
      } else {
        console.log(`[ArticleService] ℹ️  No external sources, using AI-only enhancement`);
      }

      // Log enhancement type
      let enhancementType = 'unknown';
      if (enhancementResult.enhancedContent && enhancementResult.sourceUrls.length > 0) {
        enhancementType = 'ai_enhanced_with_sources';
        console.log(`[ArticleService] ✓ AI enhancement with ${enhancementResult.sourceUrls.length} external sources`);
      } else if (enhancementResult.enhancedContent) {
        enhancementType = 'ai_only';
        console.log(`[ArticleService] ✓ AI-only enhancement (no external sources available)`);
      } else if (enhancementResult.sourceUrls.length > 0) {
        enhancementType = 'sources_only';
        console.log(`[ArticleService] ✓ Found ${enhancementResult.sourceUrls.length} external sources (no AI enhancement)`);
      }

      // Update article with enhancement results
      const updateData = {
        sourceUrls: enhancementResult.sourceUrls || [],
        references: enhancementResult.references,
        enhancedAt: new Date(),
        status: 'Enhanced', // Set status to Enhanced
      };

      // CRITICAL: Only update enhancedContent and set isAiEnhanced if LLM rewriting actually succeeded
      // Guarantee: isAiEnhanced = true ONLY if enhancedContent exists and is different from original
      if (enhancementResult.enhancedContent && enhancementResult.enhancedContent.trim().length > 0) {
        // Verify enhancedContent is actually different from originalContent
        if (enhancementResult.enhancedContent.trim() === article.originalContent.trim()) {
          console.warn(`[ArticleService] ⚠️  WARNING: Enhanced content is identical to original, marking as not AI-enhanced`);
          updateData.enhancedContent = null;  // Do NOT save identical content
          updateData.isAiEnhanced = false;     // Do NOT mark as AI-enhanced
          console.log(`[ArticleService] → Article will remain in 'not enhanced' state`);
        } else {
          // Content is different - save it and mark as AI-enhanced
          updateData.enhancedContent = enhancementResult.enhancedContent;
          updateData.isAiEnhanced = true;
          console.log(`[ArticleService] ✓ AI-enhanced content saved (${enhancementResult.enhancedContent.length} chars)`);
          console.log(`[ArticleService] ✓ Article marked as AI-Enhanced`);
        }
      } else {
        // No AI enhancement - do NOT mark as AI-enhanced even if sources exist
        updateData.enhancedContent = null;
        updateData.isAiEnhanced = false;
        console.log(`[ArticleService] ℹ️  No AI-enhanced content generated`);
        if (enhancementResult.sourceUrls && enhancementResult.sourceUrls.length > 0) {
          console.log(`[ArticleService] ℹ️  However, found ${enhancementResult.sourceUrls.length} external sources`);
          console.log(`[ArticleService] → Article marked as NOT AI-enhanced (sources alone don't count)`);
        }
      }

      // Save updated article
      console.log(`[ArticleService] Saving updated article to MongoDB...`);
      const enhancedArticle = await Article.findByIdAndUpdate(id, updateData, {
        new: true,
        runValidators: true,
      });

      if (!enhancedArticle) {
        console.error(`[ArticleService] ❌ Failed to update article in database`);
        throw new AppError('Failed to save enhanced article', 500);
      }

      console.log(`[ArticleService] ✓ Article updated successfully`);
      console.log(`[ArticleService] Final State:`);
      console.log(`  • Enhancement Type: ${enhancementType}`);
      console.log(`  • isAiEnhanced: ${enhancedArticle.isAiEnhanced ? '✅ TRUE (has enhanced content)' : '❌ FALSE (no enhanced content)'}`);
      console.log(`  • Enhanced Content: ${enhancedArticle.enhancedContent ? enhancedArticle.enhancedContent.length + ' chars' : 'none (null)'}`);
      console.log(`  • Source URLs: ${enhancedArticle.sourceUrls.length}`);
      console.log(`  • References: ${enhancedArticle.references ? 'yes' : 'no'}`);
      
      // CONSISTENCY CHECK: Verify state is never partially enhanced
      if (!enhancedArticle.enhancedContent && enhancedArticle.isAiEnhanced) {
        console.error(`[ArticleService] 🔴 CONSISTENCY VIOLATION: isAiEnhanced=true but no enhancedContent!`);
        console.error(`[ArticleService] This is a data corruption issue that must be fixed`);
      }
      if (enhancedArticle.enhancedContent && !enhancedArticle.isAiEnhanced) {
        console.warn(`[ArticleService] ⚠️  Note: enhancedContent exists but isAiEnhanced=false (content was identical to original)`);
      }
      
      console.log(`${'-'.repeat(70)}`);
      console.log(`[ArticleService] ✨ ENHANCEMENT COMPLETE`);
      console.log(`${'═'.repeat(70)}\n`);

      return enhancedArticle;
    } catch (error) {
      if (error.name === 'CastError') {
        throw new AppError('Invalid article ID format', 400);
      }

      if (error instanceof AppError) {
        throw error;
      }

      throw new AppError(`Error enhancing article: ${error.message}`, 500);
    }
  }
}

module.exports = ArticleService;
