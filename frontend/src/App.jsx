import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import ArticleList from './components/ArticleList';
import ArticleDetail from './components/ArticleDetail';

/**
 * Main App Component - Router setup and layout
 */
function App() {
  return (
    <Router>
      <div className="flex flex-col min-h-screen bg-gray-50">
        {/* Header */}
        <Header />

        {/* Main Content */}
        <main className="flex-grow">
          <Routes>
            {/* Article List Page */}
            <Route path="/" element={<ArticleList />} />

            {/* Article Detail Page */}
            <Route path="/article/:id" element={<ArticleDetail />} />

            {/* 404 Page with improved typography */}
            <Route
              path="*"
              element={
                <div className="max-w-7xl mx-auto px-md sm:px-lg lg:px-lg py-3xl">
                  <div className="text-center">
                    <h1 className="text-5xl font-bold text-gray-900 mb-md">
                      Page Not Found
                    </h1>
                    <p className="text-xl text-gray-700 mb-lg leading-relaxed max-w-readable mx-auto">
                      The page you're looking for doesn't exist. Please check the URL or navigate back to the articles list.
                    </p>
                    <a
                      href="/"
                      className="inline-block px-lg py-md bg-primary-600 text-white text-base font-semibold rounded-lg hover:bg-primary-700 transition-colors duration-200"
                    >
                      Back to Articles
                    </a>
                  </div>
                </div>
              }
            />
          </Routes>
        </main>

        {/* Footer */}
        <Footer />
      </div>
    </Router>
  );
}

export default App;
