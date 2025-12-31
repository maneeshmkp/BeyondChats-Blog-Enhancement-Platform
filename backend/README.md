# BeyondChats Article Intelligence System - Backend

Production-quality Node.js backend for the BeyondChats Article Intelligence System.

## Features

- **Web Scraping**: Automatically scrape blog articles from BeyondChats using Cheerio and Axios
- **RESTful APIs**: Complete CRUD operations for article management
- **MongoDB Integration**: Persistent storage with Mongoose ODM
- **Error Handling**: Comprehensive error handling with custom error classes
- **Service Layer Architecture**: Clean separation of concerns with service layer pattern
- **Environment Configuration**: Secure configuration management with environment variables
- **Input Validation**: Request validation and sanitization
- **Response Formatting**: Consistent API response format
- **Database Indexing**: Optimized database queries with indexes

## Project Structure

```
backend/
├── src/
│   ├── config/
│   │   ├── config.js          # Configuration management
│   │   └── database.js        # MongoDB connection setup
│   ├── models/
│   │   └── Article.js         # Mongoose Article schema
│   ├── services/
│   │   ├── ArticleService.js  # Business logic for articles
│   │   └── ScrapingService.js # Web scraping logic
│   ├── routes/
│   │   ├── articleRoutes.js   # Article API routes
│   │   └── indexRoutes.js     # Health check & info routes
│   ├── middleware/
│   │   ├── errorHandler.js    # Error handling middleware
│   │   ├── notFound.js        # 404 handler
│   │   └── responseFormatter.js # Response formatting
│   ├── utils/
│   │   ├── AppError.js        # Custom error class
│   │   └── catchAsync.js      # Async error wrapper
│   └── server.js              # Express server setup
├── .env.example               # Environment variables template
├── .gitignore                 # Git ignore file
├── package.json               # Project dependencies
└── README.md                  # This file
```

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

4. Configure your `.env` file:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/beyondchats
NODE_ENV=development
LOG_LEVEL=info
SCRAPE_URL=https://beyondchats.com/blogs/
MAX_ARTICLES=5
```

## Usage

### Development Mode

```bash
npm run dev
```

This will start the server with automatic restart on file changes (using Nodemon).

### Production Mode

```bash
npm start
```

## API Endpoints

### Health & Info

- **GET** `/` - API information
- **GET** `/health` - Health check

### Articles

#### Create Article
```http
POST /articles
Content-Type: application/json

{
  "title": "Article Title",
  "content": "Article content here...",
  "originalUrl": "https://example.com/article",
  "author": "Author Name",
  "publishedDate": "2024-01-01T00:00:00Z"
}
```

#### Get All Articles
```http
GET /articles?page=1&limit=10&active=true
```

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Articles per page (default: 10)
- `active` (optional): Filter by active status (default: true)

**Response:**
```json
{
  "success": true,
  "statusCode": 200,
  "data": {
    "articles": [
      {
        "_id": "...",
        "title": "...",
        "content": "...",
        "originalUrl": "...",
        "slug": "...",
        "author": "...",
        "publishedDate": "...",
        "scrapedAt": "...",
        "isActive": true,
        "createdAt": "...",
        "updatedAt": "..."
      }
    ],
    "pagination": {
      "total": 15,
      "page": 1,
      "limit": 10,
      "pages": 2
    }
  }
}
```

#### Get Article by ID
```http
GET /articles/:id
```

#### Update Article
```http
PUT /articles/:id
Content-Type: application/json

{
  "title": "Updated Title",
  "content": "Updated content...",
  "author": "New Author",
  "isActive": true
}
```

#### Delete Article
```http
DELETE /articles/:id
```

#### Soft Delete (Mark as Inactive)
```http
DELETE /articles/:id/soft
```

#### Scrape Articles
```http
POST /articles/scrape
```

Scrapes the 5 oldest articles from BeyondChats blog and stores them in MongoDB.

**Response:**
```json
{
  "success": true,
  "statusCode": 201,
  "data": {
    "total": 5,
    "created": 5,
    "failed": 0,
    "errors": []
  }
}
```

## Error Handling

The API returns consistent error responses:

```json
{
  "success": false,
  "statusCode": 400,
  "message": "Error description"
}
```

Common HTTP Status Codes:
- `200 OK` - Successful GET, PUT request
- `201 Created` - Successful POST request
- `400 Bad Request` - Validation error
- `404 Not Found` - Resource not found
- `409 Conflict` - Duplicate unique field
- `500 Internal Server Error` - Server error
- `503 Service Unavailable` - Cannot reach external service
- `504 Gateway Timeout` - Request timeout

## Database Schema

### Article Model

```javascript
{
  title: String (required, max 500 chars),
  content: String (required),
  originalUrl: String (required, unique),
  slug: String (unique, sparse),
  author: String (optional),
  publishedDate: Date (optional),
  scrapedAt: Date (default: now),
  isActive: Boolean (default: true),
  createdAt: Date (auto),
  updatedAt: Date (auto)
}
```

**Indexes:**
- `slug` - For fast slug-based queries
- `originalUrl` - For duplicate detection
- `createdAt` - For date-based sorting

## Technologies Used

- **Express.js** - Web framework
- **MongoDB & Mongoose** - Database and ODM
- **Axios** - HTTP client for scraping
- **Cheerio** - HTML parsing library
- **CORS** - Cross-origin request handling
- **dotenv** - Environment variable management
- **slug** - URL-friendly string generation

## Development

### Dependencies

- `express` - Web server
- `mongoose` - MongoDB object modeling
- `axios` - HTTP requests
- `cheerio` - jQuery-like syntax for parsing HTML
- `cors` - Enable CORS
- `dotenv` - Environment variables
- `slug` - Generate URL slugs

### Dev Dependencies

- `nodemon` - Auto-restart server on file changes

## Best Practices Implemented

1. **Clean Architecture**: Service layer for business logic, separation of concerns
2. **Error Handling**: Custom AppError class, centralized error handler
3. **Validation**: Input validation and mongoose schema validation
4. **Security**: CORS enabled, sanitized inputs, environment variables for secrets
5. **Performance**: Database indexing, lean queries, pagination support
6. **Code Quality**: Consistent naming, comments, modular structure
7. **Async Handling**: Proper promise handling with try-catch wrapper
8. **Logging**: Development-mode stack traces in error responses

## Future Enhancements

- [ ] User authentication and authorization
- [ ] Article search and filtering by tags
- [ ] Rate limiting and request throttling
- [ ] Webhook support for external updates
- [ ] Article versioning and history tracking
- [ ] Integration with LLM for article enhancement
- [ ] Automated testing suite (Jest)
- [ ] API documentation with Swagger/OpenAPI

## License

ISC
