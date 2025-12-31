# BeyondChats Article Enhancement Automation (Phase 2)

Standalone Node.js automation script that enhances blog articles by researching top-ranking content, extracting insights, and using GPT-4 to rewrite and improve articles with proper citations.

## Features

- **Intelligent Google Search**: Find top-ranking articles related to your content
- **Smart Content Scraping**: Extract main content from external articles
- **LLM-Powered Rewriting**: Use GPT-4 to enhance formatting, structure, and depth
- **Automatic Citations**: Add references to source articles
- **Batch Processing**: Enhance multiple articles with rate limiting
- **Single Article Mode**: Enhance specific articles by ID
- **Comprehensive Logging**: Detailed progress tracking with debug mode
- **Error Handling & Retry Logic**: Robust handling of network failures with exponential backoff

## Project Structure

```
automation/
├── src/
│   ├── helpers/
│   │   ├── apiHelper.js          # Backend API interaction
│   │   ├── searchHelper.js       # Google Search integration
│   │   ├── scraperHelper.js      # Web content scraping
│   │   └── llmHelper.js          # OpenAI/LLM interaction
│   ├── utils/
│   │   ├── logger.js             # Structured logging
│   │   └── helpers.js            # Utility functions (retry, sleep)
│   ├── orchestrator.js           # Main enhancement workflow
│   ├── config.js                 # Configuration management
│   └── index.js                  # Entry point
├── .env.example                  # Environment variables template
├── .gitignore                    # Git ignore file
├── package.json                  # Dependencies
└── README.md                     # This file
```

## Installation

1. Navigate to the automation folder:
```bash
cd automation
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

4. Configure your `.env` file with required API keys:
```env
# Backend Configuration
BACKEND_API_URL=http://localhost:5000

# OpenAI Configuration (Required)
OPENAI_API_KEY=your_openai_api_key_here

# Google Search (Optional - for custom search)
GOOGLE_API_KEY=your_google_api_key_here
GOOGLE_SEARCH_ENGINE_ID=your_google_search_engine_id_here

# SerpAPI (Alternative - recommended for reliability)
SERP_API_KEY=your_serpapi_key_here

# Script Configuration
MAX_ARTICLES_PER_RUN=5
REQUEST_TIMEOUT=30000
LOG_LEVEL=info
```

## Setup Prerequisites

### 1. OpenAI API Key (Required)
- Get your API key from [OpenAI](https://platform.openai.com/api-keys)
- Ensure you have GPT-4 access in your account
- Add to `.env`: `OPENAI_API_KEY=sk-...`

### 2. Google Search (Optional)
**Option A: Google Custom Search API**
- Create a search engine at [Google Custom Search](https://cse.google.com/)
- Get API key from [Google Cloud Console](https://console.cloud.google.com/)
- Free tier: 100 queries/day

**Option B: SerpAPI (Recommended)**
- Sign up at [SerpAPI](https://serpapi.com/)
- More reliable and includes featured snippets
- Free tier: 100 searches/month

## Usage

### Enhance All Unenhanced Articles
```bash
npm start
```

Or with dev mode (auto-restart):
```bash
npm run dev
```

### Enhance Single Article
```bash
npm start -- --id=<article-id>
```

Example:
```bash
npm start -- --id=507f1f77bcf86cd799439011
```

### Available Scripts
```bash
npm start              # Run enhancement script
npm run dev            # Development mode with auto-restart
npm run enhance-all    # Enhance all articles
npm run enhance-single # Enhance a single article
```

## How It Works

### Enhancement Workflow

1. **Step 1: Search** - Search Google for articles related to the article title
2. **Step 2: Scrape** - Extract content from top 2 external articles
3. **Step 3: Extract** - Identify key insights and points from external articles
4. **Step 4: Rewrite** - Use GPT-4 to enhance formatting, structure, and depth
5. **Step 5: Cite** - Generate formatted citations for source articles
6. **Step 6: Update** - Store enhanced article back to backend

### Example Flow

```
Original Article:
"How to Start a Blog"
↓
Search Google for "How to Start a Blog"
↓
Find and scrape top 2 articles
↓
Extract key insights from external articles
↓
Send to GPT-4 with enhancement prompt
↓
GPT-4 returns better-formatted, deeper content
↓
Append citations/references
↓
Update article in MongoDB via backend API
↓
Enhanced article ready!
```

## API Integration

### Fetching Articles from Backend
```javascript
// Get articles to enhance
const articles = await fetchArticles({
  page: 1,
  limit: 5,
  isActive: true
});
```

### Updating Articles
```javascript
// Update enhanced article
await updateArticle(articleId, {
  content: enhancedContent,
  isActive: true
});
```

## Helper Functions Reference

### Search Helper (`searchHelper.js`)
```javascript
// Search Google for articles
const results = await googleSearch(query, numResults);

// Get top external links
const links = await getTopExternalLinks(title, excludeUrl, count);
```

### Scraper Helper (`scraperHelper.js`)
```javascript
// Scrape article content
const content = await scrapeArticleContent(url);

// Extract key points
const points = extractKeyPoints(content, numPoints);

// Clean text
const cleaned = cleanTextContent(text);
```

### LLM Helper (`llmHelper.js`)
```javascript
// Rewrite article with GPT-4
const enhanced = await rewriteArticleWithLLM({
  originalTitle,
  originalContent,
  topArticleContent,
  keyPoints
});

// Generate citations
const citations = await generateCitations(sources);
```

### API Helper (`apiHelper.js`)
```javascript
// Fetch articles from backend
const articles = await fetchArticles(options);

// Get single article
const article = await fetchArticleById(id);

// Update article
const updated = await updateArticle(id, data);
```

## Configuration Options

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `BACKEND_API_URL` | `http://localhost:5000` | Backend API URL |
| `OPENAI_API_KEY` | Required | OpenAI API key |
| `GOOGLE_API_KEY` | Optional | Google Custom Search API key |
| `GOOGLE_SEARCH_ENGINE_ID` | Optional | Google Search Engine ID |
| `SERP_API_KEY` | Optional | SerpAPI key |
| `MAX_ARTICLES_PER_RUN` | 5 | Max articles to process |
| `REQUEST_TIMEOUT` | 30000 | Request timeout in ms |
| `LOG_LEVEL` | info | Logging level (info/debug) |

## Error Handling

The script includes comprehensive error handling:

- **Network Failures**: Automatic retry with exponential backoff
- **Scraping Errors**: Graceful fallback if external article scraping fails
- **LLM Errors**: Detailed error logging with suggestions
- **API Errors**: Validation and helpful error messages

## Logging

### Log Levels
- **INFO**: General progress and milestones
- **SUCCESS**: Completed steps
- **WARN**: Non-fatal issues or degraded functionality
- **ERROR**: Critical failures
- **DEBUG**: Detailed debugging information (set `LOG_LEVEL=debug`)

### Example Output
```
[INFO] 2024-01-15T10:30:00.000Z - Step 1: Searching for top-ranking articles...
[SUCCESS] 2024-01-15T10:30:02.500Z - Found 2 relevant articles
[INFO] 2024-01-15T10:30:02.501Z - Step 2: Scraping external articles...
[SUCCESS] 2024-01-15T10:30:05.000Z - Successfully scraped 2 articles
[INFO] 2024-01-15T10:30:05.001Z - Step 4: Rewriting article with LLM...
[SUCCESS] 2024-01-15T10:30:15.000Z - Article rewritten successfully
[SUCCESS] 2024-01-15T10:30:16.000Z - Article updated in backend
```

## Rate Limiting

The script implements rate limiting to avoid:
- OpenAI API rate limits: ~5s delay between articles
- Google Search rate limits: Built-in retry mechanism
- Backend overload: Sequential processing with delays

## Troubleshooting

### "OPENAI_API_KEY is not set"
- Ensure you've copied `.env.example` to `.env`
- Add your actual OpenAI API key to `.env`

### "Cannot reach backend API"
- Verify backend is running on `http://localhost:5000`
- Check `BACKEND_API_URL` in `.env`

### "Google search failed"
- Try adding SerpAPI key for more reliable search
- Or configure Google Custom Search API

### "Article scraping failed"
- Normal - the script handles failures gracefully
- Check the external website's robots.txt
- Some websites may block automated scraping

### Low LLM output quality
- Check that `gpt-4-turbo` model is available in your account
- Try adjusting the prompt in `llmHelper.js`
- Ensure good external article content is being scraped

## Best Practices

1. **Start Small**: Test with 1-2 articles before running on all
2. **Monitor Costs**: GPT-4 calls can be expensive - track API usage
3. **Verify Results**: Always review enhanced articles before publishing
4. **Rate Limiting**: Adjust delays based on your API quotas
5. **Backup**: Keep original article versions safe
6. **Logging**: Enable debug logging to troubleshoot issues

## Advanced Usage

### Custom Prompt Engineering
Edit the `buildRewritePrompt` function in `llmHelper.js` to customize how articles are rewritten.

### Alternative LLM Models
Replace `gpt-4-turbo` with alternatives in `llmHelper.js`:
- `gpt-3.5-turbo` (faster, cheaper)
- `gpt-4` (more capable)
- Other OpenAI models

### Custom Scraping Logic
Modify `scraperHelper.js` for specific websites or content structures.

## Future Enhancements

- [ ] Support for multiple LLM providers (Claude, Gemini, etc.)
- [ ] Advanced SEO optimization features
- [ ] Image extraction and embedding
- [ ] Webhook support for scheduled runs
- [ ] Web UI for monitoring enhancement progress
- [ ] Integration with content management systems
- [ ] A/B testing before/after metrics
- [ ] Custom enhancement templates

## License

ISC

## Support

For issues or questions:
1. Check the troubleshooting section
2. Review environment variable configuration
3. Enable debug logging with `LOG_LEVEL=debug`
4. Check backend API is running and accessible
