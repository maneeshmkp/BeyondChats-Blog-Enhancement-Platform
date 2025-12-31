# BeyondChats Article Intelligence System

A complete full-stack application for scraping, analyzing, and enhancing blog articles using AI-powered automation. This project consists of three main components: a backend API, a React frontend, and an automation engine powered by GPT-4.

## 🎯 Project Overview

The BeyondChats Article Intelligence System is designed to:
- **Scrape articles** from the BeyondChats blog
- **Analyze and enhance** article content using GPT-4
- **Research related content** via Google Search integration
- **Display results** through a modern, responsive web interface
- **Automate workflows** with intelligent batch processing

## 📁 Project Structure

```
beyondChatsAssign/
├── backend/                 # Express.js REST API
├── frontend/               # React + Vite web interface
├── automation/             # Node.js article enhancement automation
└── README.md              # This file
```

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** 16+ and npm
- **MongoDB** (local or Atlas URI)
- **OpenAI API Key** (for GPT-4 access)
- Optional: **Google Search API** or **SerpAPI** key (for search features)

### Installation & Setup

1. **Clone the repository:**
```bash
git clone <repository-url>
cd beyondChatsAssign
```

2. **Set up the backend:**
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your configuration
npm run dev
```

3. **Set up the frontend** (in a new terminal):
```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

4. **Set up automation** (in a new terminal):
```bash
cd automation
npm install
cp .env.example .env
# Edit .env with your API keys
npm start
```

The application will be available at:
- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:5000

---

## 🔧 Backend

### Overview

The backend is a production-quality Node.js/Express server that manages articles, provides REST APIs, and coordinates with the automation system.

### Features

- ✅ **RESTful APIs** - Complete CRUD operations for articles
- ✅ **MongoDB Integration** - Persistent storage with Mongoose ODM
- ✅ **Web Scraping** - Automatic article scraping from BeyondChats
- ✅ **Service Layer Architecture** - Clean separation of concerns
- ✅ **Error Handling** - Comprehensive error management with custom error classes
- ✅ **Response Formatting** - Consistent JSON API responses
- ✅ **Environment Configuration** - Secure configuration management

### Tech Stack

- **Express.js 4.18** - Web framework
- **Mongoose 8.0** - MongoDB ODM
- **Axios 1.6** - HTTP client
- **Cheerio 1.0** - Web scraping
- **Nodemon 3.0** - Development auto-reload
- **CORS** - Cross-origin resource sharing
- **OpenAI** - LLM integration

### Project Structure

```
backend/
├── src/
│   ├── config/
│   │   ├── config.js          # Configuration management
│   │   └── database.js        # MongoDB connection
│   ├── models/
│   │   └── Article.js         # Article schema
│   ├── services/
│   │   ├── ArticleService.js  # Article business logic
│   │   ├── EnhancementService.js # Enhancement logic
│   │   └── ScrapingService.js # Web scraping
│   ├── routes/
│   │   ├── articleRoutes.js   # Article endpoints
│   │   └── indexRoutes.js     # Health check & info
│   ├── middleware/
│   │   ├── errorHandler.js    # Error handling
│   │   ├── notFound.js        # 404 handler
│   │   └── responseFormatter.js # Response formatting
│   ├── utils/
│   │   ├── AppError.js        # Custom error class
│   │   └── catchAsync.js      # Async error wrapper
│   └── server.js              # Express app setup
├── .env.example               # Configuration template
├── package.json               # Dependencies
└── README.md                  # Backend documentation
```

### Environment Variables

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/beyondchats
NODE_ENV=development
LOG_LEVEL=info
SCRAPE_URL=https://beyondchats.com/blogs/
MAX_ARTICLES=5
OPENAI_API_KEY=your_openai_api_key_here
```

### API Endpoints

#### Health & Info
- `GET /` - API information
- `GET /health` - Health check

#### Articles
- `GET /api/articles` - List all articles (with pagination)
- `GET /api/articles/:id` - Get article details
- `POST /api/articles` - Create article
- `PUT /api/articles/:id` - Update article
- `DELETE /api/articles/:id` - Delete article
- `POST /api/articles/scrape` - Scrape articles from BeyondChats
- `POST /api/articles/:id/enhance` - Enhance article with AI

### Development

```bash
# Start development server
npm run dev

# Start production server
npm start

# Run tests
npm test
```

---

## 🎨 Frontend

### Overview

A modern, responsive React application that displays articles in a beautiful grid layout with side-by-side comparison of original and AI-enhanced content.

### Features

- ✨ **Article Grid Display** - Browse articles with pagination
- 🔄 **Side-by-Side Comparison** - Compare original vs. enhanced versions
- 📱 **Responsive Design** - Mobile-first, works on all devices
- 🎨 **Modern UI** - Tailwind CSS with custom theme
- ⚡ **Fast Performance** - Built with Vite for optimal performance
- 🚀 **Production Ready** - Error boundaries and loading states

### Tech Stack

- **React 18.2** - UI framework
- **React Router 6.20** - Client-side routing
- **Vite 5.0** - Build tool and dev server
- **Tailwind CSS 3.3** - Utility-first CSS framework
- **Axios 1.6** - HTTP client
- **@tailwindcss/typography** - Article styling
- **@tailwindcss/forms** - Form components

### Project Structure

```
frontend/
├── src/
│   ├── components/
│   │   ├── Header.jsx          # Navigation header
│   │   ├── Footer.jsx          # Footer
│   │   ├── ArticleList.jsx     # Article grid view
│   │   ├── ArticleCard.jsx     # Single article card
│   │   ├── ArticleDetail.jsx   # Detailed view with comparison
│   │   ├── LoadingSpinner.jsx  # Loading indicator
│   │   ├── ErrorBoundary.jsx   # Error handling
│   │   └── EmptyState.jsx      # Empty state display
│   ├── services/
│   │   └── articleService.js   # API client
│   ├── hooks/
│   │   └── useArticles.js      # Custom hook for articles
│   ├── App.jsx                 # Main app with routing
│   ├── main.jsx                # Entry point
│   └── index.css               # Global styles
├── index.html                  # HTML shell
├── tailwind.config.js          # Tailwind configuration
├── vite.config.js              # Vite configuration
├── .env.example                # Configuration template
└── package.json                # Dependencies
```

### Environment Variables

```env
VITE_API_URL=http://localhost:5000/api
VITE_APP_LOG_LEVEL=info
```

### Development

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

The dev server runs on `http://localhost:5173` by default.

### Pages

- **Home (/)** - Grid view of all articles with pagination
- **Article Detail (/article/:id)** - Full article view with original and enhanced content comparison
- **404** - Not found page with navigation back to articles

---

## 🤖 Automation Engine

### Overview

A standalone Node.js automation script that enhances articles by researching related content, scraping insights, and using GPT-4 to rewrite articles with citations.

### Features

- 🔍 **Intelligent Google Search** - Find top-ranking related articles
- 🧠 **Smart Content Scraping** - Extract main content from external sources
- ✍️ **LLM-Powered Rewriting** - GPT-4 enhancement with improved structure and depth
- 📚 **Automatic Citations** - Add references to source articles
- 📦 **Batch Processing** - Enhance multiple articles with rate limiting
- 📄 **Single Article Mode** - Enhance specific articles by ID
- 📊 **Comprehensive Logging** - Detailed progress tracking
- 🔄 **Retry Logic** - Robust error handling with exponential backoff

### Tech Stack

- **Node.js** - Runtime
- **Axios 1.6** - HTTP client
- **Cheerio 1.0** - Web scraping
- **OpenAI 4.26** - GPT-4 integration
- **Nodemon 3.0** - Development auto-reload
- **dotenv 16.3** - Environment configuration

### Project Structure

```
automation/
├── src/
│   ├── helpers/
│   │   ├── apiHelper.js        # Backend API interaction
│   │   ├── searchHelper.js     # Google Search integration
│   │   ├── scraperHelper.js    # Web content scraping
│   │   └── llmHelper.js        # OpenAI/LLM interaction
│   ├── utils/
│   │   ├── logger.js           # Structured logging
│   │   └── helpers.js          # Utility functions
│   ├── orchestrator.js         # Main enhancement workflow
│   ├── config.js               # Configuration management
│   └── index.js                # Entry point
├── .env.example                # Configuration template
├── package.json                # Dependencies
└── README.md                   # Automation documentation
```

### Environment Variables

```env
# Backend
BACKEND_API_URL=http://localhost:5000

# OpenAI (Required)
OPENAI_API_KEY=your_openai_api_key_here

# Google Search (Optional)
GOOGLE_API_KEY=your_google_api_key_here
GOOGLE_SEARCH_ENGINE_ID=your_google_search_engine_id_here

# SerpAPI (Alternative - Recommended)
SERP_API_KEY=your_serpapi_key_here

# Configuration
MAX_ARTICLES_PER_RUN=5
REQUEST_TIMEOUT=30000
LOG_LEVEL=info
```

### Usage

```bash
# Enhance all unenhanced articles
npm start

# Enhance all articles (including previously enhanced)
npm run enhance-all

# Enhance a specific article by ID
npm run enhance-single <article_id>

# Development mode with auto-reload
npm run dev
```

### API Keys Setup

#### OpenAI (Required)
1. Get API key from [OpenAI Platform](https://platform.openai.com/api-keys)
2. Ensure you have GPT-4 access enabled
3. Add to `.env`: `OPENAI_API_KEY=sk-...`

#### Google Search (Optional)
**Option A: Google Custom Search API**
- Create search engine at [Google Custom Search](https://cse.google.com/)
- Get API key from [Google Cloud Console](https://console.cloud.google.com/)
- Free tier: 100 queries/day

**Option B: SerpAPI (Recommended)**
- Sign up at [SerpAPI](https://serpapi.com/)
- More reliable with featured snippets
- Free tier: 100 searches/month

---

## 🔄 Workflow

### Complete Article Enhancement Flow

```
1. Backend scrapes articles from BeyondChats
   ↓
2. Articles stored in MongoDB
   ↓
3. Frontend displays articles in grid view
   ↓
4. User can view original article
   ↓
5. Automation engine enhances article with:
   - Google Search for related content
   - Content scraping from top results
   - GPT-4 rewriting with citations
   ↓
6. Enhanced version stored in database
   ↓
7. Frontend displays side-by-side comparison
```

---

## 🛠️ Development

### Running All Services

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

**Terminal 3 - Automation:**
```bash
cd automation
npm run dev
```

### Database Setup

#### Local MongoDB
```bash
# Install MongoDB
# Start MongoDB service
mongod

# Default connection
MONGODB_URI=mongodb://localhost:27017/beyondchats
```

#### MongoDB Atlas (Cloud)
```bash
# Create cluster at https://www.mongodb.com/cloud/atlas
# Get connection string
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/beyondchats
```

### Common Development Tasks

```bash
# Check backend health
curl http://localhost:5000/health

# Get all articles
curl http://localhost:5000/api/articles

# View frontend
open http://localhost:5173

# Check logs
npm run dev  # with LOG_LEVEL=debug
```

---

## 📦 Dependencies Overview

### Backend
- **express** - Web server
- **mongoose** - Database ORM
- **axios** - HTTP requests
- **cheerio** - Web scraping
- **cors** - Cross-origin requests
- **openai** - LLM integration
- **nodemon** - Development tool

### Frontend
- **react** - UI framework
- **react-router-dom** - Routing
- **axios** - HTTP client
- **tailwindcss** - CSS framework
- **vite** - Build tool

### Automation
- **axios** - HTTP requests
- **cheerio** - Web scraping
- **openai** - LLM integration
- **dotenv** - Configuration

---

## 🚨 Error Handling

All components include comprehensive error handling:

- **Backend:** Custom error classes with HTTP status codes
- **Frontend:** Error boundaries and user-friendly messages
- **Automation:** Retry logic with exponential backoff

---

## 📝 Configuration

Each component has a `.env.example` file. Copy and customize:

```bash
# Backend
cp backend/.env.example backend/.env

# Frontend
cp frontend/.env.example frontend/.env.local

# Automation
cp automation/.env.example automation/.env
```

---

## 🔒 Security

- Environment variables for sensitive data
- CORS configured for frontend origin
- MongoDB Atlas URI for cloud deployments
- Input validation on all APIs
- Error messages don't expose internal details

---

## 📊 Project Status

- ✅ Backend API - Production ready
- ✅ Frontend UI - Production ready
- ✅ Article scraping - Fully functional
- ✅ AI enhancement - Fully functional
- ✅ Automation engine - Fully functional
- ✅ Error handling - Comprehensive
- ✅ Logging - Implemented

---

## 🤝 Contributing

1. Create a feature branch
2. Make your changes
3. Test locally with all three services running
4. Push to repository
5. Create a pull request

---

## 📄 License

ISC

---

## 🆘 Troubleshooting

### Backend won't start
- Check MongoDB connection
- Verify `MONGODB_URI` in `.env`
- Check port 5000 is available
- Run `npm install` in backend directory

### Frontend shows blank page
- Check backend is running on port 5000
- Verify `VITE_API_URL` in `.env.local`
- Open browser console for errors
- Clear browser cache

### Automation script fails
- Verify OpenAI API key is valid
- Check backend is running
- Check network connectivity
- Review logs with `LOG_LEVEL=debug`

### Articles not scraping
- Verify `SCRAPE_URL` is correct
- Check network connectivity
- Verify MongoDB is running
- Check `MAX_ARTICLES` setting

---

## 📞 Support

For issues or questions:
1. Check the README.md in each component folder
2. Review error logs in console
3. Verify all environment variables are set
4. Check API endpoint availability

---

## 🎓 Learning Resources

- [Express.js Documentation](https://expressjs.com/)
- [React Documentation](https://react.dev/)
- [MongoDB Documentation](https://docs.mongodb.com/)
- [Tailwind CSS](https://tailwindcss.com/)
- [OpenAI API](https://platform.openai.com/docs/)
- [Vite Guide](https://vitejs.dev/)

---

**Last Updated:** December 31, 2025

**Version:** 1.0.0
