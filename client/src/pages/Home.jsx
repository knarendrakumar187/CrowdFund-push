import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import CampaignCard from '../components/campaign/CampaignCard';
import { ArrowRight, TrendingUp } from 'lucide-react';

const categories = ['tech', 'art', 'music', 'film', 'games', 'food', 'community'];

const Home = () => {
  const [featured, setFeatured] = useState([]);
  const [trending, setTrending] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCampaigns = async () => {
      try {
        const [featuredRes, trendingRes] = await Promise.all([
          api.get('/campaigns?featured=true&limit=3'),
          api.get('/campaigns?sort=popular&limit=6')
        ]);
        setFeatured(featuredRes.data.data.campaigns);
        setTrending(trendingRes.data.data.campaigns);
      } catch (error) {
        console.error('Failed to fetch home campaigns', error);
      } finally {
        setLoading(false);
      }
    };
    fetchCampaigns();
  }, []);

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-hero-gradient text-white overflow-hidden py-32">
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center z-10">
          <h1 className="text-5xl md:text-6xl font-display font-extrabold tracking-tight mb-6 animate-slide-up">
            Bring creative projects to life.
          </h1>
          <p className="text-xl md:text-2xl text-gray-200 mb-10 max-w-3xl mx-auto font-light">
            Join the community of creators and backers making the impossible, possible.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link to="/campaigns" className="bg-primary-600 hover:bg-primary-500 text-white font-semibold py-4 px-8 rounded-full text-lg transition-all duration-300 transform hover:-translate-y-1 shadow-lg hover:shadow-primary-500/50">
              Discover Projects
            </Link>
            <Link to="/register" className="bg-white/10 backdrop-blur-sm border border-white/30 hover:bg-white/20 text-white font-semibold py-4 px-8 rounded-full text-lg transition-all duration-300">
              Start a Campaign
            </Link>
          </div>
        </div>
      </section>

      {/* Categories Bar */}
      <div className="bg-white border-b border-gray-100 py-4 shadow-sm relative z-20 -mt-8 mx-4 sm:mx-8 rounded-xl">
        <div className="max-w-7xl mx-auto px-4 flex overflow-x-auto hide-scrollbar gap-6 items-center justify-center">
          {categories.map((c) => (
            <Link key={c} to={`/campaigns?category=${c}`} className="text-sm font-medium text-gray-600 hover:text-primary-600 uppercase tracking-widest whitespace-nowrap transition-colors">
              {c}
            </Link>
          ))}
        </div>
      </div>

      <main className="flex-grow pt-16 pb-24">
        {/* Featured Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-24">
          <div className="flex justify-between items-end mb-8 block border-b border-gray-200 pb-4">
            <div>
              <h2 className="text-3xl font-display font-bold text-gray-900">Featured Projects</h2>
              <p className="text-gray-500 mt-2">Hand-picked by our team</p>
            </div>
            <Link to="/campaigns?featured=true" className="text-primary-600 hover:text-primary-700 font-medium flex items-center group hidden sm:flex">
              View all featured <ArrowRight className="ml-1 w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[1, 2, 3].map(i => <div key={i} className="h-96 bg-gray-100 rounded-xl animate-pulse"></div>)}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {featured.map(campaign => (
                <CampaignCard key={campaign._id} campaign={campaign} />
              ))}
            </div>
          )}
        </section>

        {/* Trending Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-8 block border-b border-gray-200 pb-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-8 h-8 text-primary-500" />
              <div>
                <h2 className="text-3xl font-display font-bold text-gray-900">Trending Now</h2>
                <p className="text-gray-500 mt-2">Projects gaining momentum</p>
              </div>
            </div>
            <Link to="/campaigns?sort=popular" className="text-primary-600 hover:text-primary-700 font-medium flex items-center group hidden sm:flex">
              Explore trending <ArrowRight className="ml-1 w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3, 4, 5, 6].map(i => <div key={i} className="h-96 bg-gray-100 rounded-xl animate-pulse"></div>)}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {trending.map(campaign => (
                <CampaignCard key={campaign._id} campaign={campaign} />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default Home;
