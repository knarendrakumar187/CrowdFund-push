import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api/axios';
import ProgressBar from '../../components/ui/ProgressBar';
import CategoryBadge from '../../components/ui/CategoryBadge';
import CountdownTimer from '../../components/ui/CountdownTimer';
import PledgeTierCard from '../../components/pledge/PledgeTierCard';
import { Users, Clock, Target, AlertCircle } from 'lucide-react';

const CampaignDetail = () => {
  const { id } = useParams();
  const [campaign, setCampaign] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    const fetchCampaign = async () => {
      try {
        const { data } = await api.get(`/campaigns/${id}`);
        setCampaign(data.data.campaign);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load campaign');
      } finally {
        setLoading(false);
      }
    };
    fetchCampaign();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (error || !campaign) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center max-w-md">
          <AlertCircle className="mx-auto h-12 w-12 text-red-500 mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Campaign Not Found</h2>
          <p className="text-gray-500 mb-6">{error}</p>
          <Link to="/campaigns" className="text-primary-600 font-medium hover:underline">
            Browse other campaigns
          </Link>
        </div>
      </div>
    );
  }

  const isFundingActive = campaign.status === 'active' && new Date(campaign.deadline) > new Date();
  const percentFunded = campaign.goalAmount > 0 
    ? Math.min(Math.round((campaign.raisedAmount / campaign.goalAmount) * 100), 100)
    : 0;

  return (
    <div className="bg-white min-h-screen">
      {/* Header Info */}
      <div className="bg-gray-50 border-b border-gray-200 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center max-w-4xl">
          <div className="mb-4">
            <CategoryBadge category={campaign.category} />
          </div>
          <h1 className="text-4xl md:text-5xl font-display font-extrabold text-gray-900 tracking-tight leading-tight mb-4">
            {campaign.title}
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            {campaign.shortDescription}
          </p>
          <div className="mt-6 flex items-center justify-center space-x-2 text-sm text-gray-500">
            <span>Created by</span>
            <span className="font-semibold text-gray-900 flex items-center gap-2">
              {campaign.creator?.avatar ? (
                <img src={campaign.creator.avatar} alt={campaign.creator.name} className="w-6 h-6 rounded-full" />
              ) : (
                <div className="w-6 h-6 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-xs font-bold">
                  {campaign.creator?.name?.charAt(0)}
                </div>
              )}
              {campaign.creator?.name}
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          {/* Main Content: Images + Story */}
          <div className="lg:col-span-8">
            {/* Gallery */}
            <div className="mb-12">
              <div className="aspect-video bg-gray-100 rounded-xl overflow-hidden mb-4 border border-gray-200 shadow-sm relative group">
                <img 
                  src={campaign.images?.length > 0 ? campaign.images[activeImage] : 'https://images.unsplash.com/photo-1557804506-669a67965ba0?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'} 
                  alt={campaign.title} 
                  className="w-full h-full object-cover transition-opacity duration-300"
                />
              </div>
              
              {campaign.images?.length > 1 && (
                <div className="flex space-x-3 overflow-x-auto pb-2 hide-scrollbar">
                  {campaign.images.map((img, idx) => (
                    <button 
                      key={idx}
                      onClick={() => setActiveImage(idx)}
                      className={`flex-shrink-0 w-24 aspect-video rounded-md overflow-hidden border-2 transition-all ${activeImage === idx ? 'border-primary-600 ring-2 ring-primary-200' : 'border-transparent opacity-70 hover:opacity-100'}`}
                    >
                      <img src={img} alt={`Thumb ${idx}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Story */}
            <div className="prose prose-lg max-w-none text-gray-700">
              <h2 className="text-2xl font-bold text-gray-900 border-b pb-2 mb-6">About this project</h2>
              <div dangerouslySetInnerHTML={{ __html: campaign.description.replace(/\n/g, '<br />') }} />
            </div>
          </div>

          {/* Sidebar: Stats + Tiers */}
          <div className="lg:col-span-4">
            <div className="sticky top-24">
              
              {/* Progress Stats Box */}
              <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 mb-8 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary-400 to-primary-600"></div>
                
                <div className="mb-6">
                  <ProgressBar percent={percentFunded} />
                </div>

                <div className="flex flex-col gap-6">
                  <div>
                    <div className="text-4xl font-display font-bold text-gray-900">${campaign.raisedAmount.toLocaleString()}</div>
                    <div className="text-sm font-medium text-gray-500 uppercase tracking-wide mt-1">
                      pledged of ${campaign.goalAmount.toLocaleString()} goal
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <Users className="text-gray-400 w-8 h-8 p-1.5 bg-gray-50 rounded-full" />
                    <div>
                      <div className="text-2xl font-bold text-gray-900">{campaign.backerCount}</div>
                      <div className="text-sm font-medium text-gray-500 uppercase tracking-wide">Backers</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <Clock className="text-gray-400 w-8 h-8 p-1.5 bg-gray-50 rounded-full" />
                    <div>
                      <div className="text-2xl font-bold text-gray-900">
                        <CountdownTimer deadline={campaign.deadline} />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-8 pt-6 border-t border-gray-100">
                  {isFundingActive ? (
                    <a href="#tiers" className="block w-full py-4 text-center bg-primary-600 text-white font-bold rounded-lg hover:bg-primary-700 transition shadow-md hover:shadow-lg transform hover:-translate-y-0.5">
                      Back this project
                    </a>
                  ) : (
                    <div className="w-full py-3 text-center bg-gray-100 text-gray-600 font-bold rounded-lg cursor-not-allowed">
                      Funding {campaign.status === 'funded' ? 'Successful' : 'Ended'}
                    </div>
                  )}
                  {campaign.status === 'funded' && (
                    <p className="text-center text-sm text-green-600 font-medium mt-3">Successfully funded!</p>
                  )}
                </div>
              </div>

              {/* Founder Info */}
              <div className="bg-gray-50 rounded-xl p-6 mb-8 border border-gray-200">
                <h3 className="font-bold text-gray-900 mb-4">Creator</h3>
                <div className="flex items-start gap-4">
                  {campaign.creator?.avatar ? (
                    <img src={campaign.creator.avatar} alt="Creator" className="w-12 h-12 rounded-full shadow-sm" />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center font-bold text-xl">
                      {campaign.creator?.name?.charAt(0)}
                    </div>
                  )}
                  <div>
                    <h4 className="font-semibold text-gray-900">{campaign.creator?.name}</h4>
                    <p className="text-sm text-gray-500 line-clamp-3 mt-1">{campaign.creator?.bio || 'No bio provided.'}</p>
                  </div>
                </div>
              </div>

              {/* Tiers List */}
              <div id="tiers" className="scroll-mt-24">
                <h3 className="text-2xl font-bold text-gray-900 mb-6">Support Options</h3>
                
                {/* No-reward pledge option */}
                <div className="border border-gray-200 rounded-xl p-6 mb-6 hover:border-primary-300 transition-colors bg-white">
                  <h4 className="text-lg font-bold text-gray-900 mb-2">Pledge without a reward</h4>
                  <p className="text-gray-600 text-sm mb-4">Back it because you believe in it. Support the project for no reward, just because it speaks to you.</p>
                  <Link 
                    to={isFundingActive ? `/checkout/${campaign._id}` : '#'}
                    className={`block w-full py-2 text-center rounded-md font-medium text-sm transition-colors ${
                      isFundingActive 
                        ? 'bg-primary-50 text-primary-700 hover:bg-primary-100' 
                        : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    }`}
                  >
                    Back project
                  </Link>
                </div>

                <div className="space-y-6">
                  {campaign.pledgeTiers?.sort((a,b) => a.minAmount - b.minAmount).map(tier => (
                    <PledgeTierCard 
                      key={tier._id} 
                      tier={tier} 
                      campaignId={campaign._id} 
                      isActive={isFundingActive}
                    />
                  ))}
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CampaignDetail;
