import React, { useState, useEffect } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { Lock } from 'lucide-react';

const stripePromise = loadStripe(process.env.REACT_APP_STRIPE_PUBLIC_KEY);

const CheckoutForm = ({ clientSecret, campaignId, tierId, amount }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [message, setMessage] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!stripe || !elements) return;

    setIsLoading(true);

    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/payment-success?campaign_id=${campaignId}&tier_id=${tierId || ''}&amount=${amount}`,
      },
      redirect: 'if_required', // Avoid full redirect if possible to confirm manually
    });

    if (error) {
      setMessage(error.message);
      setIsLoading(false);
    } else if (paymentIntent && paymentIntent.status === 'succeeded') {
      // Manual confirmation fallback if redirect was prevented
      try {
        await api.post('/pledges/confirm', {
          paymentIntentId: paymentIntent.id,
          campaignId,
          tierId,
          amount,
        });
        window.location.href = `/payment-success?payment_intent_client_secret=${clientSecret}&campaign_id=${campaignId}&tier_id=${tierId || ''}&amount=${amount}`;
      } catch (err) {
        setMessage('Payment succeeded but failed to record in database. Please contact support.');
        setIsLoading(false);
      }
    } else {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mt-6">
      <PaymentElement id="payment-element" />
      <button 
        disabled={isLoading || !stripe || !elements} 
        id="submit"
        className="mt-6 w-full bg-primary-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-primary-700 transition disabled:opacity-50 flex items-center justify-center gap-2"
      >
        <Lock className="w-4 h-4" />
        {isLoading ? 'Processing...' : `Pay $${amount}`}
      </button>
      {message && <div className="text-red-500 mt-4 text-sm text-center">{message}</div>}
    </form>
  );
};

const Checkout = () => {
  const { campaignId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  
  const [clientSecret, setClientSecret] = useState('');
  const [loading, setLoading] = useState(true);
  const [campaign, setCampaign] = useState(null);
  
  const amount = location.state?.amount || 10;
  const tierId = location.state?.tierId || null;

  useEffect(() => {
    if (!campaignId) {
      navigate('/campaigns');
      return;
    }

    const initCheckout = async () => {
      try {
        const campRes = await api.get(`/campaigns/${campaignId}`);
        setCampaign(campRes.data.data.campaign);

        const intentRes = await api.post('/pledges/create-intent', {
          campaignId,
          tierId,
          amount
        });
        setClientSecret(intentRes.data.data.clientSecret);
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to initialize checkout');
        navigate(`/campaigns/${campaignId}`);
      } finally {
        setLoading(false);
      }
    };

    initCheckout();
  }, [campaignId, tierId, amount, navigate]);

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-gray-50"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div></div>;

  const appearance = {
    theme: 'stripe',
    variables: {
      colorPrimary: '#3b5bff',
      colorBackground: '#ffffff',
      colorText: '#30313d',
      colorDanger: '#df1b41',
      fontFamily: 'Inter, system-ui, sans-serif',
      spacingUnit: '4px',
      borderRadius: '8px',
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="mb-8 flex items-center justify-between">
          <h1 className="text-3xl font-display font-bold text-gray-900">Checkout</h1>
          <button onClick={() => navigate(-1)} className="text-sm font-medium text-gray-500 hover:text-gray-900">Cancel</button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Order Summary */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 h-fit order-2 md:order-1">
            <h2 className="text-lg font-bold text-gray-900 mb-4 border-b pb-4">Order Summary</h2>
            
            <div className="flex items-start gap-4 mb-6">
              {campaign?.images?.length > 0 ? (
                <img src={campaign.images[0]} alt="" className="w-16 h-16 object-cover rounded-md flex-shrink-0" />
              ) : (
                <img src="https://images.unsplash.com/photo-1557804506-669a67965ba0?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" alt="" className="w-16 h-16 object-cover rounded-md flex-shrink-0" />
              )}
              <div>
                <p className="font-semibold text-gray-900">{campaign?.title}</p>
                <p className="text-sm text-gray-500">By {campaign?.creator?.name}</p>
              </div>
            </div>

            <div className="border-t pt-4 space-y-2 text-sm text-gray-600">
              <div className="flex justify-between">
                <span>Pledge amount</span>
                <span className="font-medium text-gray-900">${amount.toFixed(2)}</span>
              </div>
              {tierId && (
                <div className="flex justify-between">
                  <span>Selected reward</span>
                  <span className="font-medium text-primary-600">Included</span>
                </div>
              )}
            </div>

            <div className="border-t mt-4 pt-4 flex justify-between items-center text-lg font-bold">
              <span>Total</span>
              <span>${amount.toFixed(2)}</span>
            </div>
            
            <p className="text-xs text-gray-500 mt-6 text-center">
              Your payment is processed securely by Stripe. We do not store your credit card information.
            </p>
          </div>

          {/* Payment Form */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 order-1 md:order-2">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Payment Details</h2>
            {clientSecret && (
              <Elements options={{ clientSecret, appearance }} stripe={stripePromise}>
                <CheckoutForm clientSecret={clientSecret} campaignId={campaignId} tierId={tierId} amount={amount} />
              </Elements>
            )}
          </div>

        </div>

      </div>
    </div>
  );
};

export default Checkout;
