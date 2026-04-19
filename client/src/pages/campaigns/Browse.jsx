import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../../api/axios';
import CampaignCard from '../../components/campaign/CampaignCard';
import { Search, Filter, ChevronLeft, ChevronRight } from 'lucide-react';

const CATEGORIES = ['all', 'tech', 'art', 'music', 'film', 'games', 'food', 'community', 'fashion', 'health', 'education'];
const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'most-funded', label: 'Most Funded' },
  { value: 'ending-soon', label: 'Ending Soon' },
  { value: 'popular', label: 'Most Popular' }
];

const Browse = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [campaigns, setCampaigns] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
  const category = searchParams.get('category') || 'all';
  const sort = searchParams.get('sort') || 'newest';
  const page = parseInt(searchParams.get('page')) || 1;

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchCampaigns();
    }, 400);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm, category, sort, page]);

  const fetchCampaigns = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (category !== 'all') params.append('category', category);
      params.append('sort', sort);
      params.append('page', page);
      params.append('limit', 9);
      
      const { data } = await api.get(`/campaigns?${params.toString()}`);
      setCampaigns(data.data.campaigns);
      setPagination(data.data.pagination);
    } catch (error) {
      console.error('Failed to fetch campaigns', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    updateParams({ search: e.target.value, page: 1 });
  };

  const updateParams = (updates) => {
    const newParams = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (value && value !== 'all') {
        newParams.set(key, value);
      } else {
        newParams.delete(key);
      }
    });
    setSearchParams(newParams);
  };

  return (
    <div className="bg-gray-50 min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="mb-8">
          <h1 className="text-4xl font-display font-extrabold text-gray-900 mb-4">Discover Projects</h1>
          <p className="text-lg text-gray-600">Find and support the ideas you believe in.</p>
        </div>

        {/* Filters and Search */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 mb-8 flex flex-col md:flex-row gap-4 justify-between items-center z-10 relative">
          
          <div className="relative w-full md:w-96">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search campaigns..."
              value={searchTerm}
              onChange={handleSearch}
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 sm:text-sm transition-colors"
            />
          </div>

          <div className="flex flex-wrap gap-4 w-full md:w-auto items-center">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-gray-500" />
              <select
                value={category}
                onChange={(e) => updateParams({ category: e.target.value, page: 1 })}
                className="block w-full py-2 pl-3 pr-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm cursor-pointer"
              >
                {CATEGORIES.map(c => (
                  <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
                ))}
              </select>
            </div>

            <select
              value={sort}
              onChange={(e) => updateParams({ sort: e.target.value, page: 1 })}
              className="block w-full py-2 pl-3 pr-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm cursor-pointer"
            >
              {SORT_OPTIONS.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Results Info */}
        <div className="mb-6 text-sm text-gray-500 font-medium">
          {loading ? 'Searching...' : `Found ${pagination.total} campaigns`}
        </div>

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-xl h-96 animate-pulse shadow border border-gray-100 hidden sm:block"></div>
            ))}
          </div>
        ) : campaigns.length > 0 ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
              {campaigns.map(campaign => (
                <CampaignCard key={campaign._id} campaign={campaign} />
              ))}
            </div>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="flex justify-center items-center space-x-2">
                <button
                  onClick={() => updateParams({ page: page - 1 })}
                  disabled={page === 1}
                  className="p-2 border border-gray-300 rounded-md bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft className="w-5 h-5 text-gray-600" />
                </button>
                <span className="text-sm font-medium text-gray-700 px-4">
                  Page {page} of {pagination.totalPages}
                </span>
                <button
                  onClick={() => updateParams({ page: page + 1 })}
                  disabled={page === pagination.totalPages}
                  className="p-2 border border-gray-300 rounded-md bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronRight className="w-5 h-5 text-gray-600" />
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-24 bg-white rounded-xl border border-gray-200">
            <h3 className="text-xl font-medium text-gray-900 mb-2">No campaigns found</h3>
            <p className="text-gray-500">Try adjusting your filters or search term.</p>
            <button 
              onClick={() => setSearchParams({})}
              className="mt-4 text-primary-600 font-medium hover:text-primary-700 underline"
            >
              Clear all filters
            </button>
          </div>
        )}

      </div>
    </div>
  );
};

export default Browse;
