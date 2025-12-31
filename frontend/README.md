# BeyondChats Article Intelligence System - Frontend

A modern React.js frontend for the BeyondChats Article Intelligence System, featuring a responsive UI for displaying, comparing, and analyzing AI-enhanced articles.

## Features

- ✨ **Article Display** - Browse a grid of original and AI-enhanced articles
- 🔄 **Side-by-Side Comparison** - Compare original content with AI-enhanced versions
- 📱 **Responsive Design** - Mobile-first design that works on all devices
- 🎨 **Modern UI** - Built with Tailwind CSS with custom theme colors
- ⚡ **Fast Performance** - Built with Vite for optimal build and development experience
- 🔄 **Real-time Updates** - Automatic pagination and data fetching
- 🚀 **Production Ready** - Proper error handling and loading states

## Tech Stack

- **React 18.2** - UI framework
- **React Router 6.20** - Client-side routing
- **Axios 1.6** - HTTP client
- **Tailwind CSS 3.3** - Utility-first CSS framework
- **Vite 5.0** - Build tool and dev server
- **@tailwindcss/forms** - Form styling plugin
- **@tailwindcss/typography** - Typography plugin for article content

## Project Structure

```
frontend/
├── src/
│   ├── components/           # React components
│   │   ├── Header.jsx       # Navigation header
│   │   ├── Footer.jsx       # Footer
│   │   ├── ArticleList.jsx  # Article grid with pagination
│   │   ├── ArticleCard.jsx  # Individual article card
│   │   ├── ArticleDetail.jsx # Full article view with comparison
│   │   ├── LoadingSpinner.jsx # Loading indicator
│   │   ├── ErrorBoundary.jsx # Error handling
│   │   └── EmptyState.jsx   # Empty state display
│   ├── services/
│   │   └── articleService.js # API client and functions
│   ├── hooks/
│   │   └── useArticles.js    # Custom hook for article fetching
│   ├── App.jsx              # Main app with routing
│   ├── main.jsx             # Entry point
│   └── index.css            # Global styles and Tailwind directives
├── public/
│   └── vite.svg            # Vite logo
├── index.html              # HTML shell
├── tailwind.config.js      # Tailwind configuration
├── postcss.config.js       # PostCSS configuration
├── vite.config.js          # Vite configuration
├── .env.example            # Environment variables template
├── .gitignore              # Git ignore rules
└── package.json            # Dependencies and scripts

```

## Installation

### Prerequisites
- Node.js 16+ 
- npm or yarn
- Backend API running on `http://localhost:5000`

### Setup

1. **Install dependencies:**
   ```bash
   cd frontend
   npm install
   ```

2. **Create environment file:**
   ```bash
   cp .env.example .env.local
   ```

3. **Edit `.env.local` (optional):**
   ```env
   VITE_API_URL=http://localhost:5000/api
   VITE_APP_LOG_LEVEL=info
   ```

## Development

### Start Development Server

```bash
npm run dev
```

This will start the Vite dev server at `http://localhost:5000` (or the next available port).

### Build for Production

```bash
npm run build
```

Output files will be in the `dist/` directory.

### Preview Production Build

```bash
npm run preview
```

## API Integration

The frontend communicates with the backend API via the `articleService.js` module:

### Available Functions

```javascript
// Fetch articles with pagination
const response = await fetchArticles({ page: 1, limit: 12 });

// Fetch single article by ID
const article = await fetchArticleById('article-id');

// Update article
const updated = await updateArticle('article-id', { title: 'New Title' });

// Delete article
await deleteArticle('article-id');

// Check backend health
const status = await fetchHealthStatus();
```

## Component Documentation

### Header
Sticky navigation header with logo and links.
- **Props:** None
- **Features:** Responsive menu, sticky positioning

### Footer
Multi-section footer with links and copyright.
- **Props:** None
- **Features:** Dynamic year, responsive grid

### ArticleList
Grid display of articles with pagination.
- **Props:** None (uses custom hook)
- **Features:** Loading skeleton, error handling, pagination controls

### ArticleCard
Individual article preview card.
- **Props:** 
  - `article` - Article object
  - `onClick` - Click handler (optional)
- **Features:** Hover effects, status badges, truncated content

### ArticleDetail
Full article view with original vs enhanced comparison.
- **Props:** Uses URL params via React Router
- **Features:** Side-by-side view toggle, full content display, metadata section

### Custom Hooks

#### useArticles
Custom hook for fetching and managing articles state.
```javascript
const { articles, pagination, loading, error } = useArticles({
  page: 1,
  limit: 12,
  active: true,
});
```

## Styling

### Tailwind CSS Configuration

- **Primary Color:** Custom color palette (50-900 shades)
- **Custom Utilities:** Article content styling (headings, paragraphs, blockquotes, etc.)
- **Plugins:** Forms, Typography, Line Clamp
- **Responsive Breakpoints:** sm (640px), md (768px), lg (1024px), xl (1280px), 2xl (1536px)

### Custom CSS Classes

The `index.css` includes:
- `.prose-reset` - Reset prose styling
- `.article-content` - Styling for article content display
- Custom scrollbar styling
- Smooth scroll behavior

## Error Handling

The frontend implements comprehensive error handling:

1. **ErrorBoundary** - Catches React component errors
2. **Loading States** - Skeleton screens during data fetching
3. **Error Messages** - User-friendly error display
4. **Empty States** - Proper handling of no-data scenarios

## Performance Optimization

- **Code Splitting** - Route-based code splitting with React Router
- **Lazy Loading** - Components load only when needed
- **Optimized Images** - Images are served efficiently
- **Caching** - Axios client includes timeout and error handling

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Troubleshooting

### Backend Connection Issues

If the frontend can't connect to the backend:

1. Verify backend is running on `http://localhost:5000`
2. Check `VITE_API_URL` in `.env.local`
3. Ensure CORS is enabled on backend
4. Check browser console for error messages

### Port Already in Use

If port 5000 is already in use:

```bash
# Change port in vite.config.js
# or let Vite pick the next available port
npm run dev
```

### Build Issues

If `npm run build` fails:

```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
npm run build
```

## Contributing

1. Create a feature branch
2. Make changes following the existing code style
3. Test thoroughly in development
4. Submit a pull request

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `VITE_API_URL` | `http://localhost:5000/api` | Backend API URL |
| `VITE_APP_LOG_LEVEL` | `info` | Logging level |

## Deployment

### Vercel

```bash
npm run build
vercel
```

### Netlify

```bash
npm run build
netlify deploy --prod --dir=dist
```

### Docker

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "run", "preview"]
```

## License

This project is part of BeyondChats Article Intelligence System.

## Support

For issues and questions, please refer to the main project documentation.
