import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-gray-50 border-t border-gray-200 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-1">
            <Link to="/" className="font-display font-bold text-2xl text-primary-600 tracking-tight">
              CrowdFund
            </Link>
            <p className="mt-4 text-sm text-gray-500">
              Empowering creators and backers to bring creative projects to life.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-900 tracking-wider uppercase">Explore</h3>
            <ul className="mt-4 space-y-4">
              <li><Link to="/campaigns" className="text-base text-gray-500 hover:text-gray-900">Discover Campaigns</Link></li>
              <li><Link to="/campaigns?category=tech" className="text-base text-gray-500 hover:text-gray-900">Tech</Link></li>
              <li><Link to="/campaigns?category=art" className="text-base text-gray-500 hover:text-gray-900">Art</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-900 tracking-wider uppercase">About</h3>
            <ul className="mt-4 space-y-4">
              <li><Link to="#" className="text-base text-gray-500 hover:text-gray-900">About Us</Link></li>
              <li><Link to="#" className="text-base text-gray-500 hover:text-gray-900">Careers</Link></li>
              <li><Link to="#" className="text-base text-gray-500 hover:text-gray-900">Press</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-900 tracking-wider uppercase">Support</h3>
            <ul className="mt-4 space-y-4">
              <li><Link to="#" className="text-base text-gray-500 hover:text-gray-900">Help Center</Link></li>
              <li><Link to="#" className="text-base text-gray-500 hover:text-gray-900">Terms of Use</Link></li>
              <li><Link to="#" className="text-base text-gray-500 hover:text-gray-900">Privacy Policy</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-12 border-t border-gray-200 pt-8 flex items-center justify-between">
          <p className="text-base text-gray-400">
            &copy; {new Date().getFullYear()} CrowdFund Inc. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
