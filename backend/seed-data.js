const mongoose = require('mongoose');
const config = require('./src/config/config');
const Article = require('./src/models/Article');

const sampleArticles = [
  {
    title: 'Getting Started with BeyondChats AI Integration',
    originalContent: 'Learn how to integrate BeyondChats AI into your website. This comprehensive guide covers setup, configuration, and best practices for deploying AI chatbots.\n\nIntroduction:\nBeyondChats is a powerful AI platform that enables businesses to integrate intelligent chatbots into their websites. With its intuitive interface and robust API, you can have a fully functional AI assistant up and running in minutes.\n\nKey Features:\n- Easy integration with existing websites\n- Natural language processing capabilities\n- Multi-channel support (website, email, messaging apps)\n- Analytics and reporting tools\n- Customizable bot personalities\n\nGetting Started:\nTo begin, sign up for a BeyondChats account and navigate to the integration section. Follow the step-by-step guide to install the chatbot code on your website. The process typically takes less than 15 minutes.',
    content: 'Learn how to integrate BeyondChats AI into your website. This comprehensive guide covers setup, configuration, and best practices for deploying AI chatbots.',
    originalUrl: 'https://blog.beyondchats.com/getting-started-ai-integration',
    author: 'Sarah Johnson',
    publishedDate: new Date('2024-01-15'),
    slug: 'getting-started-ai-integration',
    isActive: true,
  },
  {
    title: 'Advanced Customer Support Automation',
    originalContent: 'Discover how AI-powered automation can revolutionize your customer support. Reduce response times by 80% and improve customer satisfaction with intelligent routing and responses.\n\nWhy Automation Matters:\nCustomer support is one of the most important touchpoints in the customer journey. With BeyondChats AI automation, you can:\n- Respond to customer inquiries 24/7\n- Route complex issues to appropriate human agents\n- Provide instant answers to frequently asked questions\n- Reduce support ticket volume by 75%\n- Improve customer satisfaction scores\n\nImplementation Strategy:\nStart by analyzing your current support tickets to identify common questions. Use these to train your AI model. Gradually expand automation to handle more complex scenarios.\n\nBest Practices:\n- Always provide a way for customers to escalate to human support\n- Monitor bot performance and continuously improve responses\n- Keep your knowledge base updated',
    content: 'Discover how AI-powered automation can revolutionize your customer support. Reduce response times by 80% and improve customer satisfaction with intelligent routing and responses.',
    originalUrl: 'https://blog.beyondchats.com/advanced-support-automation',
    author: 'Mike Chen',
    publishedDate: new Date('2024-01-20'),
    slug: 'advanced-support-automation',
    isActive: true,
  },
  {
    title: 'Analytics and Performance Monitoring',
    originalContent: 'Track key performance indicators for your AI chatbot. Learn how to measure engagement, resolution rates, and customer satisfaction to optimize your support strategy.\n\nKey Metrics to Monitor:\n- Conversation completion rate: Percentage of conversations resolved without escalation\n- Customer satisfaction score: Rate how satisfied customers are with bot responses\n- Average response time: How quickly the bot responds to inquiries\n- Engagement rate: Percentage of website visitors who interact with the chatbot\n- Resolution rate: Percentage of issues solved on first contact\n\nUnderstanding Your Data:\nBeyondChats provides comprehensive dashboards showing real-time metrics. Use these insights to identify bottlenecks and improvement opportunities. Track trends over time to measure the impact of changes.\n\nActionable Insights:\nRegularly review analytics data to optimize your chatbot performance. Look for patterns in conversations that failed or required escalation. Use this feedback to improve your knowledge base and bot training.',
    content: 'Track key performance indicators for your AI chatbot. Learn how to measure engagement, resolution rates, and customer satisfaction to optimize your support strategy.',
    originalUrl: 'https://blog.beyondchats.com/analytics-performance-monitoring',
    author: 'Emma Wilson',
    publishedDate: new Date('2024-01-25'),
    slug: 'analytics-performance-monitoring',
    isActive: true,
  },
  {
    title: 'Multilingual Support with BeyondChats',
    originalContent: 'Expand your reach globally with native multilingual support. BeyondChats provides seamless translation and localization for serving customers in 50+ languages.\n\nSupported Languages:\nBeyondChats supports automatic translation for 50+ languages including Spanish, French, German, Mandarin, Japanese, Arabic, Portuguese, and many more.\n\nKey Benefits:\n- Reach customers in their native language\n- Improve customer satisfaction and engagement\n- Expand into new international markets\n- Reduce translation costs with AI-powered automation\n\nImplementation:\nSimply enable multilingual mode in your BeyondChats settings. The system automatically detects the customer\'s language and responds accordingly. You can also manually set the language preference for specific regions.\n\nQuality Assurance:\nWhile AI translation is powerful, we recommend having native speakers review translations for critical messages. This ensures cultural appropriateness and accuracy.',
    content: 'Expand your reach globally with native multilingual support. BeyondChats provides seamless translation and localization for serving customers in 50+ languages.',
    originalUrl: 'https://blog.beyondchats.com/multilingual-support',
    author: 'John Martinez',
    publishedDate: new Date('2024-02-01'),
    slug: 'multilingual-support',
    isActive: true,
  },
  {
    title: 'Security Best Practices for AI Chatbots',
    originalContent: 'Protect your customer data with enterprise-grade security. Learn about encryption, compliance certifications, and security protocols to ensure your chatbot meets regulatory requirements.\n\nSecurity Measures:\n- End-to-end encryption for all communications\n- GDPR compliance with data retention policies\n- SOC 2 Type II certification\n- Regular security audits and penetration testing\n- Role-based access control\n\nData Protection:\nBeyondChats follows industry best practices for data protection. All customer data is encrypted both in transit and at rest. We maintain strict access controls and audit logs.\n\nCompliance:\nOur platform is compliant with:\n- General Data Protection Regulation (GDPR)\n- California Consumer Privacy Act (CCPA)\n- Health Insurance Portability and Accountability Act (HIPAA)\n- Payment Card Industry Data Security Standard (PCI-DSS)\n\nRecommendations:\nRegularly review access logs and security settings. Use strong passwords and enable two-factor authentication for admin accounts.',
    content: 'Protect your customer data with enterprise-grade security. Learn about encryption, compliance certifications, and security protocols to ensure your chatbot meets regulatory requirements.',
    originalUrl: 'https://blog.beyondchats.com/security-best-practices',
    author: 'David Kumar',
    publishedDate: new Date('2024-02-05'),
    slug: 'security-best-practices',
    isActive: true,
  },
];

async function seedDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect(config.mongodbUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✓ Connected to MongoDB');

    // Clear existing articles
    await Article.deleteMany({});
    console.log('✓ Cleared existing articles');

    // Insert sample data
    const inserted = await Article.insertMany(sampleArticles);
    console.log(`✓ Inserted ${inserted.length} sample articles`);

    console.log('\nSample Articles:');
    inserted.forEach((article, index) => {
      console.log(`  ${index + 1}. ${article.title}`);
    });

    process.exit(0);
  } catch (error) {
    console.error('✗ Seeding failed:', error.message);
    process.exit(1);
  }
}

seedDatabase();
