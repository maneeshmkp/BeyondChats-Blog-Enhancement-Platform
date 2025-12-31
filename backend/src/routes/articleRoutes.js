const express = require('express');
const ArticleService = require('../services/ArticleService');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/AppError');

const router = express.Router();

/**
 * POST /articles
 * Create a new article
 */
router.post(
  '/',
  catchAsync(async (req, res) => {
    const { title, content, originalUrl } = req.body;

    // Validate required fields
    if (!title || !content || !originalUrl) {
      throw new AppError('Title, content, and originalUrl are required', 400);
    }

    const article = await ArticleService.createArticle(req.body);

    res.status(201).json(article);
  })
);

/**
 * GET /articles
 * Get all articles with pagination
 */
router.get(
  '/',
  catchAsync(async (req, res) => {
    const { page = 1, limit = 10, active = true } = req.query;

    const result = await ArticleService.getArticles({
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
      isActive: active === 'true' || active === '1',
    });

    res.json(result);
  })
);

/**
 * GET /articles/scrape
 * Scrape articles from BeyondChats blog
 */
router.post(
  '/scrape',
  catchAsync(async (req, res) => {
    const config = require('../config/config');
    const result = await ArticleService.scrapeAndStoreArticles(
      config.scrapeUrl,
      config.maxArticles
    );

    res.status(201).json(result);
  })
);
/**
 * POST /articles/scrape/last-page
 * Scrape articles from the last page of BeyondChats blog (5 oldest articles)
 */
router.post(
  '/scrape/last-page',
  catchAsync(async (req, res) => {
    const config = require('../config/config');
    const result = await ArticleService.scrapeLastPageArticles(
      config.scrapeUrl,
      config.maxArticles
    );

    res.status(201).json({
      message: 'Successfully scraped articles from the last page',
      data: result,
    });
  })
);
/**
 * GET /articles/:id
 * Get article by ID
 */
router.get(
  '/:id',
  catchAsync(async (req, res) => {
    const article = await ArticleService.getArticleById(req.params.id);
    res.json(article);
  })
);

/**
 * PUT /articles/:id
 * Update article
 */
router.put(
  '/:id',
  catchAsync(async (req, res) => {
    const { title, content, originalUrl, author, publishedDate, isActive } = req.body;

    const updateData = {};
    if (title !== undefined) updateData.title = title;
    if (content !== undefined) updateData.content = content;
    if (originalUrl !== undefined) updateData.originalUrl = originalUrl;
    if (author !== undefined) updateData.author = author;
    if (publishedDate !== undefined) updateData.publishedDate = publishedDate;
    if (isActive !== undefined) updateData.isActive = isActive;

    if (Object.keys(updateData).length === 0) {
      throw new AppError('No fields to update provided', 400);
    }

    const article = await ArticleService.updateArticle(req.params.id, updateData);

    res.json(article);
  })
);

/**
 * DELETE /articles/:id
 * Delete article
 */
router.delete(
  '/:id',
  catchAsync(async (req, res) => {
    await ArticleService.deleteArticle(req.params.id);

    res.json({ message: 'Article deleted successfully' });
  })
);

/**
 * DELETE /articles/:id/soft
 * Soft delete (mark as inactive)
 */
router.delete(
  '/:id/soft',
  catchAsync(async (req, res) => {
    const article = await ArticleService.softDeleteArticle(req.params.id);

    res.json({ message: 'Article marked as inactive', article });
  })
);

/**
 * POST /articles/:id/enhance
 * Enhance article with Phase-2 features (Google search, scraping, LLM rewriting)
 */
router.post(
  '/:id/enhance',
  catchAsync(async (req, res) => {
    console.log(`\n[API Route] POST /articles/${req.params.id}/enhance - Enhancement request received`);
    
    try {
      const article = await ArticleService.enhanceArticle(req.params.id);

      console.log(`[API Route] ✓ Returning enhanced article to client`);
      res.json({
        success: true,
        message: 'Article enhanced successfully',
        data: article,
      });
    } catch (error) {
      console.error(`[API Route] ❌ Enhancement failed: ${error.message}`);
      // Error will be handled by catchAsync and error handler middleware
      throw error;
    }
  })
);

module.exports = router;
