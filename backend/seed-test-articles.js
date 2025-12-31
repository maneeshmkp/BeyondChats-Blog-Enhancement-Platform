#!/usr/bin/env node

/**
 * Seed Database with Test Articles
 * Usage: node seed-test-articles.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
const Article = require('./src/models/Article');

const TEST_ARTICLES = [
  {
    title: "Advanced Support Automation with AI",
    originalContent: "Customer support teams are increasingly turning to AI-powered chatbots to handle common inquiries. This article explores how automation can improve response times and reduce operational costs. Learn about the latest trends in intelligent support automation and how leading companies are implementing these solutions.",
    content: "Customer support teams are increasingly turning to AI-powered chatbots to handle common inquiries. This article explores how automation can improve response times and reduce operational costs. Learn about the latest trends in intelligent support automation and how leading companies are implementing these solutions.",
    originalUrl: "https://beyondchats.com/blogs/advanced-support-automation/",
    author: "BeyondChats Team",
    publishedDate: new Date("2023-01-20"),
    isActive: true,
  },
  {
    title: "Conversational AI for E-commerce",
    originalContent: "E-commerce businesses can leverage conversational AI to provide personalized customer experiences. Learn how to implement chatbots effectively to improve customer engagement and increase sales. This comprehensive guide covers everything from chatbot selection to deployment strategies.",
    content: "E-commerce businesses can leverage conversational AI to provide personalized customer experiences. Learn how to implement chatbots effectively to improve customer engagement and increase sales. This comprehensive guide covers everything from chatbot selection to deployment strategies.",
    originalUrl: "https://beyondchats.com/blogs/conversational-ai-ecommerce/",
    author: "BeyondChats Team",
    publishedDate: new Date("2023-02-15"),
    isActive: true,
  },
  {
    title: "Natural Language Processing in Customer Service",
    originalContent: "Natural Language Processing enables machines to understand human language with unprecedented accuracy. Discover its applications in modern customer service systems. This article explores NLP technologies that power intelligent customer support solutions.",
    content: "Natural Language Processing enables machines to understand human language with unprecedented accuracy. Discover its applications in modern customer service systems. This article explores NLP technologies that power intelligent customer support solutions.",
    originalUrl: "https://beyondchats.com/blogs/nlp-customer-service/",
    author: "BeyondChats Team",
    publishedDate: new Date("2023-03-10"),
    isActive: true,
  },
  {
    title: "Chatbot Best Practices and Implementation Guide",
    originalContent: "Building effective chatbots requires following industry best practices. This guide covers design principles, training methodologies, and deployment strategies. Learn from real-world examples and discover common pitfalls to avoid when building your customer service chatbot.",
    content: "Building effective chatbots requires following industry best practices. This guide covers design principles, training methodologies, and deployment strategies. Learn from real-world examples and discover common pitfalls to avoid when building your customer service chatbot.",
    originalUrl: "https://beyondchats.com/blogs/chatbot-best-practices/",
    author: "BeyondChats Team",
    publishedDate: new Date("2023-04-05"),
    isActive: true,
  },
  {
    title: "The Future of Conversational Interfaces",
    originalContent: "The future of customer interaction lies in natural, intuitive conversational interfaces. Explore emerging trends and cutting-edge technologies shaping the industry. This article discusses AI advancements, multi-channel support, and the evolution of customer communication.",
    content: "The future of customer interaction lies in natural, intuitive conversational interfaces. Explore emerging trends and cutting-edge technologies shaping the industry. This article discusses AI advancements, multi-channel support, and the evolution of customer communication.",
    originalUrl: "https://beyondchats.com/blogs/future-conversational-interfaces/",
    author: "BeyondChats Team",
    publishedDate: new Date("2023-05-01"),
    isActive: true,
  },
];

async function seed() {
  try {
    // Connect to MongoDB
    console.log('🔄 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Connected to MongoDB\n');

    // Delete existing articles
    console.log('🗑️  Clearing existing articles...');
    const deleteResult = await Article.deleteMany({});
    console.log(`✅ Removed ${deleteResult.deletedCount} old articles\n`);

    // Insert test articles
    console.log('📝 Inserting test articles...');
    const result = await Article.insertMany(TEST_ARTICLES);
    console.log(`✅ Inserted ${result.length} test articles\n`);

    // Display summary
    console.log('📋 Database Summary:');
    console.log('─'.repeat(70));
    
    const articles = await Article.find({}, 'title originalUrl publishedDate');
    articles.forEach((article, idx) => {
      console.log(`\n${idx + 1}. ${article.title}`);
      console.log(`   URL: ${article.originalUrl}`);
      console.log(`   Published: ${article.publishedDate.toLocaleDateString()}`);
    });

    console.log('\n' + '─'.repeat(70));
    console.log('\n✨ Database seeding complete!\n');
    console.log('📚 You now have 5 test articles ready for enhancement.');
    console.log('🚀 Next steps:');
    console.log('   1. Configure API keys in backend/.env:');
    console.log('      SERP_API_KEY=your_key');
    console.log('      OPENAI_API_KEY=your_key (optional)');
    console.log('   2. Start backend: npm run dev');
    console.log('   3. Open http://localhost:3000');
    console.log('   4. Click on an article');
    console.log('   5. Click "Enhance Article" button\n');

    process.exit(0);
  } catch (error) {
    console.error('\n❌ Seeding failed!');
    console.error('Error:', error.message);
    
    if (error.name === 'MongooseError') {
      console.error('\n🔧 Troubleshooting:');
      console.error('   1. Make sure MongoDB is running');
      console.error('   2. Check MONGODB_URI in backend/.env');
      console.error('   3. Verify the connection string is correct');
    }

    process.exit(1);
  }
}

// Run seeding
console.log('\n🌱 Starting Database Seeding...\n');
seed();
