import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

const PledgeTierCard = ({ tier, campaignId, isActive }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const isSoldOut = tier.limitedQuantity !== null && tier.claimedCount >= tier.limitedQuantity;

  const handlePledge = () => {
    if (!user) {
      navigate('/login', { state: { from: `/campaigns/${campaignId}` } });
      return;
    }
    navigate(`/checkout/${campaignId}`, { state: { tierId: tier._id, amount: tier.minAmount } });
  };

  return (
    <div className={`border rounded-xl p-6 transition-all duration-300 ${
      isSoldOut ? 'bg-gray-50 border-gray-200 opacity-75' : 
      isActive ? 'border-primary-500 shadow-md ring-1 ring-primary-500' : 'border-gray-200 hover:border-primary-300 bg-white shadow-sm'
    }`}>
      <div className="flex justify-between items-start mb-4">
        <h3 className="text-xl font-bold text-gray-900">Pledge ${tier.minAmount} or more</h3>
        {isSoldOut && (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium bg-red-100 text-red-800">
            Sold out
          </span>
        )}
      </div>
      
      <h4 className="text-lg font-medium text-gray-900 mb-2">{tier.title}</h4>
      <p className="text-gray-600 mb-6 text-sm leading-relaxed">{tier.description}</p>
      
      <div className="mb-6">
        <h5 className="text-xs font-semibold text-gray-900 uppercase tracking-wider mb-2">Rewards</h5>
        <p className="text-sm text-gray-600 font-medium">{tier.reward}</p>
      </div>

      <div className="flex justify-between items-center text-sm text-gray-500 mb-6">
        <div>
          <span className="block font-medium">Estimated delivery</span>
          <span>{tier.estimatedDelivery ? new Date(tier.estimatedDelivery).toLocaleDateString() : 'TBD'}</span>
        </div>
        <div className="text-right">
          <span className="block font-medium">Claimed</span>
          <span>{tier.claimedCount} {tier.limitedQuantity ? `/ ${tier.limitedQuantity}` : ''}</span>
        </div>
      </div>

      <button
        onClick={handlePledge}
        disabled={isSoldOut}
        className={`w-full py-3 px-4 flex justify-center items-center text-sm font-medium rounded-md text-white transition-colors
          ${isSoldOut ? 'bg-gray-400 cursor-not-allowed' : 'bg-primary-600 hover:bg-primary-700 shadow-sm'}`}
      >
        {isSoldOut ? 'All gone' : 'Back this tier'}
      </button>
    </div>
  );
};

export default PledgeTierCard;
