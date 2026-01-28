// const axios = require('axios');
// const cheerio = require('cheerio');
// const AppError = require('../utils/AppError');

// /**
//  * Enhancement Service - Phase-2 AI enhancement with Google search and LLM rewriting
//  */
// class EnhancementService {
//   /**
//    * Search Google for related articles
//    * @param {string} query - Search query (article title)
//    * @param {number} numResults - Number of results to return
//    * @returns {Promise<Array>} Search results with title, url, snippet
//    */
//   static async googleSearch(query, numResults = 5) {
//     try {
//       console.log(`\n${'='.repeat(60)}`);
//       console.log(`[EnhancementService] GOOGLE SEARCH STEP`);
//       console.log(`[EnhancementService] Query: "${query}"`);
//       console.log(`[EnhancementService] Requested results: ${numResults}`);
//       console.log(`${'-'.repeat(60)}`);

//       // Using Google Custom Search API or fallback to SerpAPI
//       const apiKey = process.env.GOOGLE_API_KEY;
//       const searchEngineId = process.env.GOOGLE_SEARCH_ENGINE_ID;
//       const serpApiKey = process.env.SERP_API_KEY;

//       // Try SerpAPI first (more reliable)
//       if (serpApiKey) {
//         return await this.serpApiSearch(query, numResults, serpApiKey);
//       }

//       // Fallback to Google Custom Search API
//       if (apiKey && searchEngineId) {
//         return await this.googleCustomSearch(query, numResults, apiKey, searchEngineId);
//       }

//       // If no API keys, use fallback mock results
//       console.warn('[EnhancementService] No search API configured, using fallback results');
//       return this.getFallbackSearchResults(query);
//     } catch (error) {
//       console.error('[EnhancementService] Google search error:', error.message);
//       return this.getFallbackSearchResults(query);
//     }
//   }

//   /**
//    * Search using SerpAPI
//    * @private
//    */
//   static async serpApiSearch(query, numResults, apiKey) {
//     try {
//       const response = await axios.get('https://serpapi.com/search', {
//         params: {
//           q: query,
//           api_key: apiKey,
//           num: numResults,
//           engine: 'google',
//         },
//         timeout: 15000,
//       });

//       const results = response.data.organic_results || [];
//       return results.slice(0, numResults).map((item) => ({
//         title: item.title,
//         url: item.link,
//         snippet: item.snippet || '',
//       }));
//     } catch (error) {
//       console.error('[EnhancementService] SerpAPI error:', error.message);
//       throw error;
//     }
//   }

//   /**
//    * Search using Google Custom Search API
//    * @private
//    */
//   static async googleCustomSearch(query, numResults, apiKey, searchEngineId) {
//     try {
//       const response = await axios.get('https://www.googleapis.com/customsearch/v1', {
//         params: {
//           q: query,
//           key: apiKey,
//           cx: searchEngineId,
//           num: Math.min(numResults, 10),
//           safe: 'active',
//         },
//         timeout: 15000,
//       });

//       const results = response.data.items || [];
//       return results.map((item) => ({
//         title: item.title,
//         url: item.link,
//         snippet: item.snippet || '',
//       }));
//     } catch (error) {
//       console.error('[EnhancementService] Google Custom Search error:', error.message);
//       throw error;
//     }
//   }

//   /**
//    * Fallback search results when API not available
//    * @private
//    */
//   static getFallbackSearchResults(query) {
//     // Returns empty results - in production, could cache or use a search service
//     return [];
//   }

//   /**
//    * Fetch and scrape content from a URL
//    * @param {string} url - URL to scrape
//    * @returns {Promise<Object>} Scraped content
//    */
//   static async scrapeUrl(url) {
//     try {
//       console.log(`\n${'='.repeat(60)}`);
//       console.log(`[EnhancementService] SCRAPE STEP`);
//       console.log(`[EnhancementService] URL: ${url}`);
//       console.log(`${'-'.repeat(60)}`);

//       const response = await axios.get(url, {
//         timeout: 10000,
//         headers: {
//           'User-Agent':
//             'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
//         },
//       });

//       const $ = cheerio.load(response.data);

//       // Remove script and style tags
//       $('script, style, nav, header, footer, .navbar, .sidebar, [class*="ad"]').remove();

//       // Extract title
//       let title =
//         $('h1').first().text() ||
//         $('title').text() ||
//         $('meta[property="og:title"]').attr('content') ||
//         '';

//       // Extract main content
//       let content = '';

//       // Try common article containers
//       const selectors = [
//         'article',
//         '[class*="article"]',
//         '[class*="post-content"]',
//         '[class*="entry-content"]',
//         'main',
//         '[role="main"]',
//         '.content',
//       ];

//       for (const selector of selectors) {
//         const element = $(selector).first();
//         if (element.length > 0) {
//           content = element.text();
//           if (content.length > 200) break;
//         }
//       }

//       // If still not enough content, get paragraphs
//       if (!content || content.length < 200) {
//         const paragraphs = $('p');
//         content = paragraphs
//           .map((_, el) => $(el).text())
//           .get()
//           .filter((text) => text.trim().length > 20)
//           .join('\n\n');
//       }

//       // Clean content
//       content = this.cleanText(content).substring(0, 1000); // Limit to 1000 chars for context

//       console.log(`[EnhancementService] Scrape success: ${content.length} chars extracted`);

//       return {
//         title: title.trim(),
//         content: content.trim(),
//         url,
//         success: content.length > 100,
//       };
//     } catch (error) {
//       console.warn(`[EnhancementService] Error scraping ${url}:`, error.message);
//       return {
//         title: '',
//         content: '',
//         url,
//         success: false,
//       };
//     }
//   }

//   /**
//    * Get top external article links and content
//    * @param {string} articleTitle - Original article title
//    * @param {string} originalUrl - Original article URL (to exclude)
//    * @param {number} count - Number of external articles to fetch
//    * @returns {Promise<Array>} Array of source articles with content
//    */
//   static async getTopExternalArticles(articleTitle, originalUrl = '', count = 2) {
//     try {
//       console.log(`[EnhancementService] Fetching top ${count} external articles for: "${articleTitle}"`);

//       // Search for related articles
//       const searchResults = await this.googleSearch(articleTitle, 10);

//       if (searchResults.length === 0) {
//         console.warn('[EnhancementService] No search results found');
//         return [];
//       }

//       // Filter results: exclude original URL and social media
//       const filteredResults = searchResults
//         .filter(
//           (result) =>
//             !result.url.toLowerCase().includes(originalUrl.toLowerCase()) &&
//             !result.url.includes('youtube.com') &&
//             !result.url.includes('twitter.com') &&
//             !result.url.includes('instagram.com') &&
//             !result.url.includes('facebook.com') &&
//             !result.url.includes('linkedin.com/feed')
//         )
//         .slice(0, count);

//       console.log(`[EnhancementService] Found ${filteredResults.length} external articles`);

//       // Scrape content from each external article
//       const externalArticles = [];

//       for (const result of filteredResults) {
//         const scraped = await this.scrapeUrl(result.url);
//         if (scraped.success) {
//           externalArticles.push({
//             title: result.title,
//             url: result.url,
//             snippet: result.snippet,
//             content: scraped.content,
//           });
//         }
//       }

//       console.log(`[EnhancementService] Successfully scraped ${externalArticles.length} articles`);
//       return externalArticles;
//     } catch (error) {
//       console.error('[EnhancementService] Error getting top external articles:', error.message);
//       return [];
//     }
//   }

//   /**
//    * Simple local enhancement when OpenAI API fails
//    * Uses structural formatting to improve content without API calls
//    * @private
//    */
//   static localEnhanceContent(title, originalContent) {
//     try {
//       console.log('[EnhancementService] 🔧 Using LOCAL ENHANCEMENT (no API calls)');
//       console.log('[EnhancementService] This enhancement uses text analysis and formatting');

//       // Split content into paragraphs
//       const paragraphs = originalContent
//         .split('\n')
//         .map(p => p.trim())
//         .filter(p => p.length > 0);

//       // Create enhanced version with better structure
//       let enhancedContent = `# ${title}\n\n`;
      
//       // Add introduction
//       enhancedContent += '## Introduction\n\n';
//       if (paragraphs.length > 0) {
//         enhancedContent += paragraphs[0] + '\n\n';
//       }
      
//       // Add main content with sections
//       enhancedContent += '## Main Points\n\n';
//       for (let i = 1; i < paragraphs.length; i++) {
//         const para = paragraphs[i];
        
//         // Create subsections for longer paragraphs
//         if (para.length > 200) {
//           const sentences = para.match(/[^.!?]+[.!?]+/g) || [para];
//           enhancedContent += `### Point ${i}\n\n`;
//           sentences.forEach(sentence => {
//             enhancedContent += '- ' + sentence.trim() + '\n';
//           });
//           enhancedContent += '\n';
//         } else {
//           enhancedContent += para + '\n\n';
//         }
//       }
      
//       // Add summary
//       enhancedContent += '## Summary\n\n';
//       enhancedContent += 'This article has been reformatted and structured for better readability and comprehension. ';
//       enhancedContent += 'The key points have been organized logically with clear sections for easier navigation.\n\n';
      
//       console.log('[EnhancementService] ✓ Local enhancement completed');
//       return enhancedContent;
//     } catch (error) {
//       console.error('[EnhancementService] Local enhancement error:', error.message);
//       return null;
//     }
//   }

//   /**
//    * Rewrite article using OpenAI LLM
//    * @param {Object} params - Parameters
//    * @param {string} params.originalTitle - Original article title
//    * @param {string} params.originalContent - Original article content
//    * @param {Array} params.externalArticles - External reference articles
//    * @returns {Promise<string>} Rewritten article content
//    */
//   static async rewriteArticleWithLLM(params) {
//     const { originalTitle, originalContent, externalArticles = [] } = params;

//     try {
//       const apiKey = process.env.OPENAI_API_KEY;

//       console.log(`\n${'='.repeat(60)}`);
//       console.log(`[EnhancementService] LLM REWRITE STEP`);
//       console.log(`[EnhancementService] Title: "${originalTitle}"`);
//       console.log(`[EnhancementService] Original content length: ${originalContent.length} chars`);
//       console.log(`[EnhancementService] External articles provided: ${externalArticles.length}`);
//       console.log(`${'-'.repeat(60)}`);

//       if (!apiKey) {
//         console.warn('[EnhancementService] ❌ OpenAI API key NOT configured - LLM rewrite will be skipped');
//         return null;
//       }

//       console.log('[EnhancementService] ✓ OpenAI API key found - proceeding with LLM rewrite');

//       // Build context from external articles
//       let referenceContext = '';
//       if (externalArticles && externalArticles.length > 0) {
//         referenceContext =
//           '\n\n## Reference Content from Related Articles:\n' +
//           externalArticles
//             .map((article, idx) => `${idx + 1}. ${article.title}\n${article.content}`)
//             .join('\n\n');
//       }

//       // Build prompt
//       const prompt = `You are a professional content writer specializing in creating comprehensive, well-structured blog articles.

// Please enhance and rewrite the following article to improve its formatting, structure, depth, and overall quality:

// ## Original Article Title
// ${originalTitle}

// ## Original Article Content
// ${originalContent}
// ${referenceContext}

// ## Requirements
// 1. Maintain the core topic and message of the original article
// 2. Improve formatting with clear headings and subheadings
// 3. Organize content in logical sections
// 4. Expand on important points with more depth and context
// 5. Add relevant examples or insights where applicable
// 6. Use bullet points or lists where appropriate
// 7. Write in a professional yet conversational tone
// 8. Keep the total length between 1000-1500 words
// 9. Do NOT include references or citations in the rewritten content
// 10. Provide ONLY the rewritten article content without any additional explanation

// Start with the rewritten article directly.`;

//       // Call OpenAI API
//       console.log('[EnhancementService] Calling OpenAI API (model: gpt-4-turbo, timeout: 60s)...');
//       const response = await axios.post(
//         'https://api.openai.com/v1/chat/completions',
//         {
//           model: 'gpt-4-turbo',
//           messages: [
//             {
//               role: 'system',
//               content:
//                 'You are a professional content writer specializing in creating comprehensive, well-structured blog articles.',
//             },
//             {
//               role: 'user',
//               content: prompt,
//             },
//           ],
//           temperature: 0.7,
//           max_tokens: 2000,
//           top_p: 0.9,
//         },
//         {
//           headers: {
//             'Authorization': `Bearer ${apiKey}`,
//             'Content-Type': 'application/json',
//           },
//           timeout: 60000,
//         }
//       );

//       console.log('[EnhancementService] ✓ OpenAI API call successful');
//       const rewrittenContent = response.data.choices?.[0]?.message?.content || '';
//       console.log(`[EnhancementService] ✓ Rewritten content received (${rewrittenContent.length} chars)`);

//       if (!rewrittenContent) {
//         console.warn('[EnhancementService] ❌ LLM returned empty content - will use original');
//         return null;
//       }

//       console.log('[EnhancementService] ✓ Article rewritten successfully');
//       return rewrittenContent;
//     } catch (error) {
//       console.error('[EnhancementService] ❌ OpenAI API Error occurred during rewrite');
      
//       if (error.response?.status === 401) {
//         console.error('[EnhancementService] ❌ OpenAI API Error: Invalid API key (401 Unauthorized)');
//         console.error('[EnhancementService]    - Check if OPENAI_API_KEY in .env is correct');
//         console.error('[EnhancementService]    - Key might have expired or been revoked');
//       } else if (error.response?.status === 429) {
//         console.error('[EnhancementService] ❌ OpenAI API Error: Rate limit exceeded (429)');
//         console.error('[EnhancementService]    - Too many requests, please wait and try again');
//       } else if (error.code === 'ECONNABORTED') {
//         console.error('[EnhancementService] ❌ OpenAI API Error: Request timeout (60s exceeded)');
//         console.error('[EnhancementService]    - API took too long to respond');
//       } else if (error.code === 'ENOTFOUND' || error.code === 'ECONNREFUSED') {
//         console.error('[EnhancementService] ❌ OpenAI API Error: Network error - cannot reach API');
//         console.error('[EnhancementService]    - Check internet connection');
//         console.error('[EnhancementService]    - API endpoint might be down');
//       } else {
//         console.error('[EnhancementService] ❌ OpenAI API Error:', error.message);
//       }
      
//       if (error.response?.data) {
//         console.error('[EnhancementService] OpenAI Response:', JSON.stringify(error.response.data, null, 2));
//       }
      
//       console.error('[EnhancementService] ⚠️  Continuing without AI enhancement...');
//       // Return null to indicate LLM enhancement failed, but continue with other enhancements
//       return null;
//     }
//   }

//   /**
//    * Generate citations/references from source articles
//    * @param {Array} sources - Source articles
//    * @returns {string} Formatted citations
//    */
//   static generateReferences(sources) {
//     try {
//       if (!sources || sources.length === 0) {
//         return '';
//       }

//       const citationText = sources
//         .map((source, index) => `${index + 1}. [${source.title}](${source.url})`)
//         .join('\n');

//       return `## References\n\n${citationText}`;
//     } catch (error) {
//       console.warn('[EnhancementService] Error generating references:', error.message);
//       return '';
//     }
//   }

//   /**
//    * Validate if a URL is accessible
//    * @param {string} url - URL to validate
//    * @returns {Promise<boolean>} True if URL is accessible
//    */
//   static async validateUrl(url) {
//     try {
//       const response = await axios.head(url, {
//         timeout: 5000,
//         maxRedirects: 5,
//       });

//       return response.status >= 200 && response.status < 400;
//     } catch (error) {
//       // Try GET as fallback
//       try {
//         const response = await axios.get(url, {
//           timeout: 5000,
//           maxRedirects: 5,
//         });

//         return response.status >= 200 && response.status < 400;
//       } catch {
//         return false;
//       }
//     }
//   }

//   /**
//    * Clean text content
//    * @private
//    */
//   static cleanText(content) {
//     if (!content) return '';

//     return content
//       .replace(/\s+/g, ' ') // Replace multiple spaces with single space
//       .replace(/\n+/g, '\n') // Replace multiple newlines with single newline
//       .trim();
//   }

//   /**
//    * Enhance article - Main orchestration method
//    * @param {string} articleTitle - Article title
//    * @param {string} originalContent - Original article content
//    * @param {string} originalUrl - Original article URL
//    * @returns {Promise<Object>} Enhancement result with enhanced content, sources, and references
//    */
//   static async enhanceArticle(articleTitle, originalContent, originalUrl) {
//     try {
//       console.log(`\n${'═'.repeat(70)}`);
//       console.log(`[EnhancementService] ████ ENHANCEMENT ORCHESTRATION START ████`);
//       console.log(`${'═'.repeat(70)}`);
//       console.log(`[EnhancementService] Article: "${articleTitle}"`);
//       console.log(`[EnhancementService] Original URL: ${originalUrl}`);
//       console.log(`[EnhancementService] Original Content Length: ${originalContent.length} chars`);
//       console.log(`${'-'.repeat(70)}`);

//       // Step 1: Find external articles
//       console.log(`\n[EnhancementService] STEP 1: Finding external articles...`);
//       const externalArticles = await this.getTopExternalArticles(
//         articleTitle,
//         originalUrl,
//         2
//       );

//       console.log(`[EnhancementService] ✓ Found ${externalArticles.length} external articles`);
//       externalArticles.forEach((article, idx) => {
//         console.log(`  ${idx + 1}. ${article.title} (${article.content.length} chars)`);
//       });

//       // Extract source URLs for storage
//       const sourceUrls = externalArticles.map((article) => ({
//         title: article.title,
//         url: article.url,
//         snippet: article.snippet,
//         isValid: true,
//       }));

//       // Step 2: Rewrite article with LLM if available (with AI-only fallback)
//       console.log(`\n[EnhancementService] STEP 2: LLM content rewriting...`);
//       let enhancedContent = null;
//       const openaiKey = process.env.OPENAI_API_KEY;

//       if (!openaiKey) {
//         console.log(`[EnhancementService] ℹ️  OpenAI key not configured - skipping LLM rewrite`);
//       } else if (externalArticles.length > 0) {
//         console.log(`[EnhancementService] ✓ OpenAI key configured with ${externalArticles.length} external sources - attempting LLM rewrite...`);
//         enhancedContent = await this.rewriteArticleWithLLM({
//           originalTitle: articleTitle,
//           originalContent,
//           externalArticles,
//         });
        
//         if (enhancedContent) {
//           console.log(`[EnhancementService] ✓ LLM rewrite successful with external sources (${enhancedContent.length} chars)`);
//         } else {
//           console.log(`[EnhancementService] ❌ LLM returned empty content with external sources`);
//         }
//       } else {
//         console.log(`[EnhancementService] ⚠️  No external articles found - attempting AI-only fallback with OpenAI...`);
//         enhancedContent = await this.rewriteArticleWithLLM({
//           originalTitle: articleTitle,
//           originalContent,
//           externalArticles: [], // Empty array = AI-only mode
//         });
        
//         if (enhancedContent) {
//           console.log(`[EnhancementService] ✓ AI-only enhancement successful (${enhancedContent.length} chars)`);
//         } else {
//           console.log(`[EnhancementService] ❌ OpenAI returned empty - using LOCAL FALLBACK enhancement`);
//           enhancedContent = this.localEnhanceContent(articleTitle, originalContent);
//           if (enhancedContent) {
//             console.log(`[EnhancementService] ✓ Local fallback enhancement successful (${enhancedContent.length} chars)`);
//           }
//         }
//       }

//       // Step 3: Generate references
//       console.log(`\n[EnhancementService] STEP 3: Generating references...`);
//       const references = this.generateReferences(externalArticles);
//       console.log(`[EnhancementService] ✓ References generated`);

//       console.log(`\n${'═'.repeat(70)}`);
//       console.log(`[EnhancementService] ✨ ENHANCEMENT COMPLETE`);
//       console.log(`${'═'.repeat(70)}`);
//       console.log(`[EnhancementService] Summary:`);
//       console.log(`  • Source URLs: ${sourceUrls.length}`);
//       console.log(`  • Enhanced Content: ${enhancedContent ? 'YES (' + enhancedContent.length + ' chars)' : 'NO'}`);
//       console.log(`  • References: ${references ? 'YES' : 'NO'}`);
//       console.log(`  • isAiEnhanced: ${!!enhancedContent}`);
//       console.log(`  • Enhancement type: ${sourceUrls.length > 0 ? (enhancedContent ? 'AI + Sources' : 'Sources only') : (enhancedContent ? 'AI-only' : 'No enhancement')}`);
//       console.log(`${'-'.repeat(70)}\n`);

//       return {
//         enhancedContent,
//         sourceUrls,
//         references,
//         isEnhanced: !!enhancedContent || sourceUrls.length > 0,
//       };
//     } catch (error) {
//       console.error('[EnhancementService] Error enhancing article:', error.message);
//       throw new AppError(
//         `Error enhancing article: ${error.message}`,
//         500
//       );
//     }
//   }
// }

// module.exports = EnhancementService;



const axios = require("axios");
const cheerio = require("cheerio");
const AppError = require("../utils/AppError");
const OpenAI = require("openai").default;

/**
 * Enhancement Service
 * Phase-2 AI enhancement with search + scraping + OpenAI rewrite
 */
class EnhancementService {

  /* =====================================================
     GOOGLE SEARCH
  ===================================================== */

  static async googleSearch(query, numResults = 5) {
    try {
      const serpApiKey = process.env.SERP_API_KEY;
      const googleApiKey = process.env.GOOGLE_API_KEY;
      const searchEngineId = process.env.GOOGLE_SEARCH_ENGINE_ID;

      if (serpApiKey) {
        return await this.serpApiSearch(query, numResults, serpApiKey);
      }

      if (googleApiKey && searchEngineId) {
        return await this.googleCustomSearch(
          query,
          numResults,
          googleApiKey,
          searchEngineId
        );
      }

      console.warn("[EnhancementService] No search API configured");
      return [];

    } catch (error) {
      console.error("[EnhancementService] Search error:", error.message);
      return [];
    }
  }

  static async serpApiSearch(query, numResults, apiKey) {
    const response = await axios.get("https://serpapi.com/search", {
      params: {
        q: query,
        api_key: apiKey,
        engine: "google",
        num: numResults
      },
      timeout: 15000
    });

    const results = response.data.organic_results || [];

    return results.slice(0, numResults).map(r => ({
      title: r.title,
      url: r.link,
      snippet: r.snippet || ""
    }));
  }

  static async googleCustomSearch(query, numResults, apiKey, cx) {
    const response = await axios.get(
      "https://www.googleapis.com/customsearch/v1",
      {
        params: {
          q: query,
          key: apiKey,
          cx,
          num: Math.min(numResults, 10)
        },
        timeout: 15000
      }
    );

    return (response.data.items || []).map(item => ({
      title: item.title,
      url: item.link,
      snippet: item.snippet || ""
    }));
  }

  /* =====================================================
     SCRAPING
  ===================================================== */

  static async scrapeUrl(url) {
    try {
      const response = await axios.get(url, {
        timeout: 10000,
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"
        }
      });

      const $ = cheerio.load(response.data);

      $("script, style, nav, footer, header").remove();

      let content = "";

      $("p").each((_, el) => {
        const text = $(el).text().trim();
        if (text.length > 40) {
          content += text + "\n\n";
        }
      });

      content = content.substring(0, 1200);

      return {
        success: content.length > 200,
        content,
        url
      };

    } catch (err) {
      return {
        success: false,
        content: "",
        url
      };
    }
  }

  /* =====================================================
     OPENAI REWRITE (FIXED)
  ===================================================== */

  static async rewriteArticleWithLLM({
    originalTitle,
    originalContent,
    externalArticles = []
  }) {
    try {
      const apiKey = process.env.OPENAI_API_KEY;

      if (!apiKey) {
        console.warn("❌ OPENAI_API_KEY not configured");
        return null;
      }

      const client = new OpenAI({ apiKey });

      let references = "";

      if (externalArticles.length > 0) {
        references =
          "\n\nReference material:\n" +
          externalArticles
            .map((a, i) =>
              `${i + 1}. ${a.title}\n${a.content}`
            )
            .join("\n\n");
      }

      const prompt = `
Rewrite and significantly enhance the article below.

Title:
${originalTitle}

Content:
${originalContent}

${references}

Requirements:
- Improve structure and readability
- Add headings and subheadings
- Expand explanations
- Professional blog tone
- 1000–1500 words
- Output ONLY the article
`;

      const response = await client.chat.completions.create({
        model: "gpt-4o-mini",
        temperature: 0.7,
        max_tokens: 1800,
        messages: [
          { role: "system", content: "You are a professional technical content writer." },
          { role: "user", content: prompt }
        ]
      });

      const content =
        response.choices?.[0]?.message?.content;

      if (!content || content.length < 200) {
        console.warn("⚠️ OpenAI returned empty content");
        return null;
      }

      console.log(`✅ AI enhancement generated (${content.length} chars)`);

      return content;

    } catch (error) {
      console.error("❌ OpenAI error:", error.message);
      return null;
    }
  }

  /* =====================================================
     MAIN ORCHESTRATION
  ===================================================== */

  static async enhanceArticle(title, originalContent, originalUrl) {
    try {
      console.log("\n========== ENHANCEMENT START ==========");

      const searchResults = await this.googleSearch(title, 5);

      const scrapedArticles = [];

      for (const result of searchResults.slice(0, 2)) {
        const scraped = await this.scrapeUrl(result.url);
        if (scraped.success) {
          scrapedArticles.push({
            title: result.title,
            url: result.url,
            content: scraped.content
          });
        }
      }

      const enhancedContent =
        await this.rewriteArticleWithLLM({
          originalTitle: title,
          originalContent,
          externalArticles: scrapedArticles
        });

      console.log("========== ENHANCEMENT COMPLETE ==========");

      return {
        enhancedContent,
        sourceUrls: scrapedArticles.map(a => ({
          title: a.title,
          url: a.url
        })),
        isEnhanced: !!enhancedContent
      };

    } catch (error) {
      throw new AppError(
        "Article enhancement failed",
        500
      );
    }
  }
}

module.exports = EnhancementService;
