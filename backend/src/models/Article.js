const mongoose = require('mongoose');

const articleSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Article title is required'],
      trim: true,
      maxlength: [500, 'Title cannot exceed 500 characters'],
    },
    originalContent: {
      type: String,
      required: [true, 'Original article content is required'],
    },
    enhancedContent: {
      type: String,
      default: null,
    },
    content: {
      type: String,
      required: [true, 'Article content is required'],
    },
    originalUrl: {
      type: String,
      required: [true, 'Original URL is required'],
      unique: true,
      lowercase: true,
    },
    sourceUrls: [
      {
        title: String,
        url: String,
        snippet: String,
        isValid: {
          type: Boolean,
          default: true,
        },
      },
    ],
    references: {
      type: String,
      default: null,
    },
    isAiEnhanced: {
      type: Boolean,
      default: false,
    },
    enhancedAt: {
      type: Date,
      default: null,
    },
    slug: {
      type: String,
      unique: true,
      sparse: true,
    },
    author: {
      type: String,
      default: null,
    },
    publishedDate: {
      type: Date,
      default: null,
    },
    scrapedAt: {
      type: Date,
      default: Date.now,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index for faster queries (slug and originalUrl are unique fields and auto-indexed)
articleSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Article', articleSchema);
