import React from 'react';
import { Heart } from 'lucide-react';
import { Link } from 'react-router-dom';

const Footer: React.FC = () => {
  return (
    <footer className="bg-gray-900 text-white py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-2">
            <h3 className="text-xl font-bold mb-4">PDFMaster</h3>
            <p className="text-gray-400 mb-4 max-w-sm">
              We make PDF tools easy, fast, and secure. All files are processed locally or securely in the cloud and deleted immediately.
            </p>
            <div className="flex items-center text-sm text-gray-500">
              Made with <Heart className="h-4 w-4 text-brand-500 mx-1 fill-current" /> by Senior Engineers
            </div>
          </div>
          <div>
            <h4 className="text-lg font-semibold mb-4">Solutions</h4>
            <ul className="space-y-2 text-gray-400">
              <li><Link to="/business" className="hover:text-white transition-colors">Business</Link></li>
              <li><Link to="/education" className="hover:text-white transition-colors">Education</Link></li>
              <li><Link to="/developers" className="hover:text-white transition-colors">Developers</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-lg font-semibold mb-4">Company</h4>
            <ul className="space-y-2 text-gray-400">
              <li><Link to="/about" className="hover:text-white transition-colors">About Us</Link></li>
              <li><Link to="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-white transition-colors">Terms of Service</Link></li>
              <li><Link to="/contact" className="hover:text-white transition-colors">Contact</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-12 pt-8 border-t border-gray-800 text-center text-gray-500 text-sm">
          &copy; {new Date().getFullYear()} PDFMaster. All rights reserved.
        </div>
      </div>
    </footer>
  );
};

export default Footer;