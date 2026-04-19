import React, { useEffect, useState } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { CheckCircle } from 'lucide-react';

const PaymentSuccess = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState('processing'); 
  const clientSecret = searchParams.get('payment_intent_client_secret');
  const paymentIntentId = searchParams.get('payment_intent'); // Stripe docs say it might come as payment_intent

  useEffect(() => {
    if (!clientSecret && !paymentIntentId) {
      navigate('/');
      return;
    }

    let intervalId;
    let attempts = 0;
    const maxAttempts = 10; // Check 10 times (20 seconds total)

    const checkStatus = async () => {
      try {
        const targetId = paymentIntentId || clientSecret.split('_secret')[0];
        const res = await api.get(`/pledges/check/${targetId}`);
        if (res.data.data.status === 'completed') {
          setStatus('success');
          clearInterval(intervalId);
        }
      } catch (error) {
        // Still processing or not webhook synced yet
        attempts++;
        if (attempts >= maxAttempts) {
          setStatus('warning');
          clearInterval(intervalId);
        }
      }
    };

    checkStatus(); // Initial check
    intervalId = setInterval(checkStatus, 2000); // Poll every 2 seconds

    return () => clearInterval(intervalId);
  }, [clientSecret, paymentIntentId, navigate]);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-12 px-4 shadow-xl sm:rounded-2xl sm:px-10 text-center border border-gray-100">
          {status === 'processing' ? (
            <div>
              <div className="mx-auto w-16 h-16 border-4 border-l-primary-600 border-gray-200 rounded-full animate-spin"></div>
              <h2 className="mt-6 text-2xl font-bold text-gray-900">Processing Payment...</h2>
            </div>
          ) : (
            <div>
              <CheckCircle className={`mx-auto h-20 w-20 mb-6 ${status === 'warning' ? 'text-yellow-500' : 'text-green-500'}`} />
              <h2 className="text-3xl font-display font-extrabold text-gray-900 mb-2">
                {status === 'warning' ? 'Payment Received' : 'Thank You!'}
              </h2>
              <p className="text-gray-600 mb-8 max-w-sm mx-auto">
                {status === 'warning' 
                  ? 'Your payment is still processing via Stripe. The pledge should appear in your profile shortly.'
                  : 'Your pledge was successful. You are now backing this project.'}
              </p>
              
              <div className="space-y-4">
                <Link 
                  to="/profile" 
                  className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                >
                  View My Pledges
                </Link>
                <Link 
                  to="/campaigns" 
                  className="w-full flex justify-center py-3 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                >
                  Discover More Projects
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PaymentSuccess;
