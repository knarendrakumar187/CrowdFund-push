import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import AuthGuard from './hooks/AuthGuard';

// Layout
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';

// Pages
import Home from './pages/Home';
import Browse from './pages/campaigns/Browse';
import CampaignDetail from './pages/campaigns/CampaignDetail';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';

// Protected Pages
import Dashboard from './pages/dashboard/Dashboard';
import CreateCampaign from './pages/dashboard/CreateCampaign';
import Profile from './pages/Profile';
import Checkout from './pages/checkout/Checkout';
import PaymentSuccess from './pages/checkout/PaymentSuccess';
import AdminDashboard from './pages/admin/AdminDashboard';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="flex flex-col min-h-screen font-sans text-gray-900 bg-white">
          <Navbar />
          <Toaster 
            position="top-center" 
            toastOptions={{
              duration: 4000,
              style: {
                background: '#333',
                color: '#fff',
                fontFamily: 'Inter, sans-serif'
              },
            }} 
          />
          
          <main className="flex-grow">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/campaigns" element={<Browse />} />
              <Route path="/campaigns/:id" element={<CampaignDetail />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password/:token" element={<ResetPassword />} />

              {/* Protected Routes */}
              <Route element={<AuthGuard />}>
                <Route path="/profile" element={<Profile />} />
                <Route path="/checkout/:campaignId" element={<Checkout />} />
                <Route path="/payment-success" element={<PaymentSuccess />} />
                
                {/* Creator Routes */}
                <Route element={<AuthGuard requireCreator={true} />}>
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/dashboard/create" element={<CreateCampaign />} />
                </Route>

                {/* Admin Routes */}
                <Route element={<AuthGuard requireAdmin={true} />}>
                  <Route path="/admin" element={<AdminDashboard />} />
                </Route>
              </Route>
              
              {/* Fallback */}
              <Route path="*" element={
                <div className="min-h-screen flex items-center justify-center text-center">
                  <div>
                    <h1 className="text-6xl font-bold text-gray-900 mb-4">404</h1>
                    <p className="text-xl text-gray-500">Page not found</p>
                  </div>
                </div>
              } />
            </Routes>
          </main>
          
          <Footer />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
