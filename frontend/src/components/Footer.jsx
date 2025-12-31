import React from 'react';

/**
 * Footer Component - Improved typography and spacing
 */
const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gray-900 text-gray-300 mt-3xl">
      <div className="max-w-7xl mx-auto px-md sm:px-lg lg:px-lg py-2xl">
        {/* Footer Grid with improved spacing */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-xl mb-2xl">
          {/* Brand Section */}
          <div>
            <h3 className="text-white font-bold text-lg mb-md leading-tight">
              BeyondChats
            </h3>
            <p className="text-gray-400 text-base leading-relaxed max-readable">
              AI-powered article intelligence system for content creators and publishers.
            </p>
          </div>

          {/* Product Column */}
          <div>
            <h4 className="text-white font-semibold text-base mb-md leading-tight">
              Product
            </h4>
            <ul className="space-y-md text-base">
              <li>
                <a 
                  href="#features" 
                  className="text-gray-400 hover:text-white transition-colors duration-200 font-medium"
                >
                  Features
                </a>
              </li>
              <li>
                <a 
                  href="#pricing" 
                  className="text-gray-400 hover:text-white transition-colors duration-200 font-medium"
                >
                  Pricing
                </a>
              </li>
              <li>
                <a 
                  href="#docs" 
                  className="text-gray-400 hover:text-white transition-colors duration-200 font-medium"
                >
                  Documentation
                </a>
              </li>
            </ul>
          </div>

          {/* Company Column */}
          <div>
            <h4 className="text-white font-semibold text-base mb-md leading-tight">
              Company
            </h4>
            <ul className="space-y-md text-base">
              <li>
                <a 
                  href="#about" 
                  className="text-gray-400 hover:text-white transition-colors duration-200 font-medium"
                >
                  About Us
                </a>
              </li>
              <li>
                <a 
                  href="#blog" 
                  className="text-gray-400 hover:text-white transition-colors duration-200 font-medium"
                >
                  Blog
                </a>
              </li>
              <li>
                <a 
                  href="#careers" 
                  className="text-gray-400 hover:text-white transition-colors duration-200 font-medium"
                >
                  Careers
                </a>
              </li>
            </ul>
          </div>

          {/* Resources Column */}
          <div>
            <h4 className="text-white font-semibold text-base mb-md leading-tight">
              Resources
            </h4>
            <ul className="space-y-md text-base">
              <li>
                <a 
                  href="#privacy" 
                  className="text-gray-400 hover:text-white transition-colors duration-200 font-medium"
                >
                  Privacy Policy
                </a>
              </li>
              <li>
                <a 
                  href="#terms" 
                  className="text-gray-400 hover:text-white transition-colors duration-200 font-medium"
                >
                  Terms of Service
                </a>
              </li>
              <li>
                <a 
                  href="#contact" 
                  className="text-gray-400 hover:text-white transition-colors duration-200 font-medium"
                >
                  Contact Us
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-gray-800 mb-lg"></div>

        {/* Footer Bottom */}
        <div className="flex flex-col md:flex-row justify-between items-center text-center md:text-left">
          <p className="text-gray-400 text-base leading-relaxed mb-md md:mb-0">
            &copy; {currentYear} BeyondChats. All rights reserved.
          </p>
          <p className="text-gray-500 text-sm font-medium">
            Made with <span className="text-red-500">❤</span> for content creators
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
