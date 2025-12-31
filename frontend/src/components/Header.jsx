import React from 'react';

/**
 * Header Component - Navigation and branding
 * Implements improved typography and spacing system
 */
const Header = () => {
  return (
    <header className="sticky top-0 z-50 bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-md sm:px-lg lg:px-lg">
        {/* Header container with improved vertical spacing */}
        <div className="flex justify-between items-center h-20">
          {/* Logo and Brand Section */}
          <div className="flex items-center space-x-md">
            {/* Logo badge */}
            <div className="w-12 h-12 bg-gradient-to-br from-primary-600 to-primary-800 rounded-lg flex items-center justify-center flex-shrink-0">
              <span className="text-white font-bold text-lg">BA</span>
            </div>
            
            {/* Brand text with proper typography */}
            <div className="min-w-0">
              <h1 className="text-xl font-bold text-gray-900 leading-tight">
                BeyondChats
              </h1>
              <p className="text-sm text-gray-600 font-medium leading-tight mt-xs">
                Article Intelligence
              </p>
            </div>
          </div>

          {/* Navigation Menu */}
          <nav className="hidden md:flex items-center space-x-lg">
            <a
              href="/"
              className="text-base font-medium text-gray-700 hover:text-primary-600 transition-colors duration-200"
            >
              Articles
            </a>
            <a
              href="#about"
              className="text-base font-medium text-gray-700 hover:text-primary-600 transition-colors duration-200"
            >
              About
            </a>
            <a
              href="#contact"
              className="text-base font-medium text-gray-700 hover:text-primary-600 transition-colors duration-200"
            >
              Contact
            </a>
          </nav>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button 
              className="p-md text-gray-700 hover:text-primary-600 transition-colors duration-200"
              aria-label="Open menu"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
