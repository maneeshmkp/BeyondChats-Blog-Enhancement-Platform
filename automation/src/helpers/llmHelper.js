const { OpenAI } = require('openai');
const Logger = require('../utils/logger');
const { retryWithBackoff } = require('../utils/helpers');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

/**
 * Call OpenAI API to rewrite article
 * @param {Object} params - Parameters for article rewriting
 * @param {string} params.originalTitle - Original article title
 * @param {string} params.originalContent - Original article content
 * @param {string} params.topArticleContent - Content from top-ranking articles
 * @param {string} params.keyPoints - Key points from external articles
 * @returns {Promise<string>} Rewritten article content
 */
const rewriteArticleWithLLM = async (params) => {
  const {
    originalTitle,
    originalContent,
    topArticleContent = '',
    keyPoints = '',
  } = params;

  try {
    Logger.debug(`Rewriting article: "${originalTitle}"`);

    const prompt = buildRewritePrompt({
      originalTitle,
      originalContent,
      topArticleContent,
      keyPoints,
    });

    const response = await retryWithBackoff(
      () =>
        openai.chat.completions.create({
          model: 'gpt-4-turbo',
          messages: [
            {
              role: 'system',
              content: `You are a professional content writer specializing in creating comprehensive, well-structured blog articles. 
Your goal is to enhance articles by:
1. Improving formatting and readability
2. Adding better structure with clear sections
3. Increasing content depth with relevant insights
4. Maintaining the original topic while incorporating best practices from similar articles
5. Using a conversational yet professional tone`,
            },
            {
              role: 'user',
              content: prompt,
            },
          ],
          temperature: 0.7,
          max_tokens: 2000,
          top_p: 0.9,
        }),
      2,
      2000
    );

    const rewrittenContent = response.choices[0]?.message?.content || '';
    Logger.success(`Article rewritten successfully`);

    return rewrittenContent;
  } catch (error) {
    Logger.error('Error rewriting article with LLM', error);
    throw error;
  }
};

/**
 * Generate citations/references from source articles
 * @param {Array<Object>} sources - Source articles
 * @returns {Promise<string>} Formatted citations
 */
const generateCitations = async (sources) => {
  try {
    if (!sources || sources.length === 0) {
      return '';
    }

    Logger.debug(`Generating ${sources.length} citations`);

    const citationText = sources
      .map(
        (source, index) =>
          `${index + 1}. ${source.title}\n   Source: ${source.url}`
      )
      .join('\n\n');

    return `## References\n\n${citationText}`;
  } catch (error) {
    Logger.warn('Error generating citations', error);
    return '';
  }
};

/**
 * Build the prompt for article rewriting
 * @param {Object} params - Prompt parameters
 * @returns {string} Formatted prompt
 */
const buildRewritePrompt = (params) => {
  const {
    originalTitle,
    originalContent,
    topArticleContent,
    keyPoints,
  } = params;

  let prompt = `Please rewrite and enhance the following article to improve its formatting, structure, and content depth:

## Original Article Title
${originalTitle}

## Original Article Content
${originalContent}

`;

  if (topArticleContent) {
    prompt += `## Reference Content from Top-Ranking Articles
${topArticleContent}

`;
  }

  if (keyPoints) {
    prompt += `## Key Points to Incorporate
${keyPoints}

`;
  }

  prompt += `## Requirements
1. Maintain the core topic and message of the original article
2. Improve formatting with clear headings and subheadings
3. Organize content in logical sections
4. Expand on important points with more depth and context
5. Add relevant examples or insights where applicable
6. Use bullet points or lists where appropriate
7. Write in a professional yet conversational tone
8. Keep the total length between 800-1200 words
9. Do NOT include references or citations in the rewritten content
10. Provide ONLY the rewritten article content without any additional explanation

Start with the rewritten article directly.`;

  return prompt;
};

/**
 * Extract metadata from article
 * @param {string} content - Article content
 * @returns {Object} Extracted metadata
 */
const extractArticleMetadata = (content) => {
  try {
    const wordCount = content.split(/\s+/).length;
    const paragraphs = content.split('\n\n').length;
    const headings = (content.match(/^#{1,6}\s/gm) || []).length;

    return {
      wordCount,
      paragraphs,
      headings,
    };
  } catch (error) {
    Logger.warn('Error extracting metadata', error);
    return {
      wordCount: 0,
      paragraphs: 0,
      headings: 0,
    };
  }
};

module.exports = {
  rewriteArticleWithLLM,
  generateCitations,
  buildRewritePrompt,
  extractArticleMetadata,
};
