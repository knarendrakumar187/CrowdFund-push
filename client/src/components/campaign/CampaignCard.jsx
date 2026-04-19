import React from 'react';
import { Link } from 'react-router-dom';
import ProgressBar from '../ui/ProgressBar';
import CategoryBadge from '../ui/CategoryBadge';
import { Camera } from 'lucide-react';

const CampaignCard = ({ campaign }) => {
  const percentFunded = campaign.goalAmount > 0 
    ? Math.min(Math.round((campaign.raisedAmount / campaign.goalAmount) * 100), 100)
    : 0;

  const getDaysLeft = () => {
    const diff = new Date(campaign.deadline) - new Date();
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return Math.max(0, days);
  };

  const daysLeft = getDaysLeft();
  const imageUrl = campaign.images && campaign.images.length > 0 
    ? campaign.images[0] 
    : 'https://images.unsplash.com/photo-1557804506-669a67965ba0?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80';

  return (
    <div className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow duration-300 border border-gray-100 overflow-hidden flex flex-col h-full group">
      <Link to={`/campaigns/${campaign.slug || campaign._id}`} className="block relative aspect-video overflow-hidden bg-gray-100">
        <img 
          src={imageUrl} 
          alt={campaign.title} 
          className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500 ease-in-out"
        />
        <div className="absolute top-4 left-4">
          <CategoryBadge category={campaign.category} />
        </div>
      </Link>
      
      <div className="p-5 flex flex-col flex-grow">
        <Link to={`/campaigns/${campaign.slug || campaign._id}`} className="hover:text-primary-600 transition-colors">
          <h3 className="font-display font-bold text-lg text-gray-900 line-clamp-2 mb-2">
            {campaign.title}
          </h3>
        </Link>
        <p className="text-sm text-gray-500 mb-4 line-clamp-3 flex-grow">
          {campaign.shortDescription || campaign.description}
        </p>

        <div className="mt-auto">
          <div className="text-sm font-medium text-gray-900 mb-2">
            ${campaign.raisedAmount.toLocaleString()} <span className="text-gray-500 font-normal">raised of ${campaign.goalAmount.toLocaleString()}</span>
          </div>
          <ProgressBar percent={percentFunded} />
          
          <div className="flex justify-between items-center mt-4 text-xs font-medium text-gray-600">
            <div className="flex items-center text-primary-600">
              <span className="text-sm border-b border-primary-600">{percentFunded}% funded</span>
            </div>
            <div className="flex space-x-4">
              <span>{campaign.backerCount} backers</span>
              <span>{daysLeft} days left</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CampaignCard;
