import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../hooks/useAuth';
import toast from 'react-hot-toast';
import { User, Edit2, Shield } from 'lucide-react';

const Profile = () => {
  const { user, setUser } = useAuth();
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({ name: '', bio: '' });
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  useEffect(() => {
    fetchProfileData();
  }, []);

  const fetchProfileData = async () => {
    try {
      const res = await api.get('/users/me/backer-profile');
      setProfileData(res.data.data);
      setFormData({
        name: res.data.data.user.name,
        bio: res.data.data.user.bio || ''
      });
    } catch (error) {
      toast.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      const res = await api.put('/users/me', formData);
      setProfileData(prev => ({ ...prev, user: res.data.data.user }));
      setUser(res.data.data.user);
      setEditing(false);
      toast.success('Profile updated');
    } catch (error) {
      toast.error('Failed to update profile');
    }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadingAvatar(true);
    const formData = new FormData();
    formData.append('avatar', file);

    try {
      const res = await api.put('/users/me/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setUser(prev => ({ ...prev, avatar: res.data.data.avatar }));
      setProfileData(prev => ({
        ...prev,
        user: { ...prev.user, avatar: res.data.data.avatar }
      }));
      toast.success('Avatar updated');
    } catch (error) {
      toast.error('Failed to update avatar');
    } finally {
      setUploadingAvatar(false);
    }
  };

  if (loading) return <div className="min-h-screen flex justify-center items-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div></div>;

  const { pledges, stats } = profileData;

  return (
    <div className="bg-gray-50 min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header section */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 mb-8">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-8">
            <div className="relative group">
              <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-white shadow-lg bg-gray-100 flex justify-center items-center">
                {user.avatar ? (
                  <img src={user.avatar} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  <User className="w-16 h-16 text-gray-400" />
                )}
              </div>
              <label className="absolute bottom-0 right-0 bg-primary-600 p-2 rounded-full text-white cursor-pointer hover:bg-primary-700 shadow-md transition">
                <Edit2 className="w-4 h-4" />
                <input type="file" className="hidden" accept="image/*" onChange={handleAvatarUpload} disabled={uploadingAvatar} />
              </label>
            </div>

            <div className="flex-grow">
              {editing ? (
                <form onSubmit={handleUpdateProfile} className="space-y-4 max-w-md">
                  <input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="block w-full border border-gray-300 rounded px-3 py-2" required />
                  <textarea value={formData.bio} onChange={e => setFormData({...formData, bio: e.target.value})} placeholder="Write a short bio..." className="block w-full border border-gray-300 rounded px-3 py-2" rows="3"></textarea>
                  <div className="flex gap-2">
                    <button type="submit" className="bg-primary-600 text-white px-4 py-2 rounded font-medium hover:bg-primary-700">Save</button>
                    <button type="button" onClick={() => setEditing(false)} className="bg-gray-200 text-gray-800 px-4 py-2 rounded font-medium hover:bg-gray-300">Cancel</button>
                  </div>
                </form>
              ) : (
                <div>
                  <h1 className="text-3xl font-display font-bold text-gray-900">{user.name}</h1>
                  <p className="text-gray-500 mt-2 max-w-2xl">{user.bio || 'No bio provided.'}</p>
                  <p className="text-sm font-medium text-primary-600 uppercase tracking-widest mt-4">
                    {user.role} role
                  </p>
                  <button onClick={() => setEditing(true)} className="mt-4 text-sm text-gray-600 hover:text-primary-600 flex items-center">
                    <Edit2 className="w-4 h-4 mr-1" /> Edit Profile
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Backer stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 text-center">
            <p className="text-gray-500 text-sm font-medium uppercase tracking-wide">Backed Projects</p>
            <p className="text-3xl font-bold text-gray-900 mt-2">{stats.uniqueCampaigns}</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 text-center">
            <p className="text-gray-500 text-sm font-medium uppercase tracking-wide">Total Pledges</p>
            <p className="text-3xl font-bold text-gray-900 mt-2">{stats.totalPledges}</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 text-center flex flex-col justify-center items-center">
            <Shield className="w-8 h-8 text-primary-500 mb-2" />
            <p className="text-gray-900 font-medium">Verified Backer</p>
          </div>
        </div>

        {/* My Pledges List */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-6 py-5 border-b border-gray-100">
            <h2 className="text-lg font-bold text-gray-900">My Backed Projects</h2>
          </div>
          {pledges.length > 0 ? (
            <ul className="divide-y divide-gray-100">
              {pledges.map(pledge => (
                <li key={pledge._id} className="p-6">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-start gap-4">
                      {pledge.campaign?.images?.length > 0 ? (
                        <div className="w-24 h-16 rounded overflow-hidden flex-shrink-0">
                           <img src={pledge.campaign.images[0]} alt="" className="w-full h-full object-cover" />
                        </div>
                      ) : (
                         <div className="w-24 h-16 rounded overflow-hidden flex-shrink-0">
                           <img src="https://images.unsplash.com/photo-1557804506-669a67965ba0?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" alt="" className="w-full h-full object-cover" />
                         </div>
                      )}
                      <div>
                        <Link to={`/campaigns/${pledge.campaign._id}`} className="text-lg font-bold text-gray-900 hover:text-primary-600 block mb-1">
                          {pledge.campaign?.title}
                        </Link>
                        <p className="text-sm text-gray-500">
                          Backed on {new Date(pledge.createdAt).toLocaleDateString()}
                        </p>
                        <span className={`inline-block mt-2 px-2 py-0.5 rounded text-xs font-medium uppercase ${
                          pledge.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                        }`}>
                          Payment {pledge.status}
                        </span>
                      </div>
                    </div>
                    
                    <div className="bg-gray-50 rounded-lg p-4 md:text-right md:bg-transparent">
                      <p className="text-sm text-gray-500 uppercase tracking-wide">Pledged Amount</p>
                      <p className="text-2xl font-bold text-gray-900">${pledge.amount}</p>
                      {pledge.tier ? (
                        <p className="text-sm text-gray-600 mt-1"><span className="font-medium">Reward:</span> {pledge.tier.title}</p>
                      ) : (
                        <p className="text-sm text-gray-500 mt-1 italic">No reward selected</p>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="p-12 text-center">
              <h3 className="text-lg font-medium text-gray-900 mb-2">You haven't backed any projects yet.</h3>
              <p className="text-gray-500 mb-6">Discover amazing campaigns and help bring them to life!</p>
              <Link to="/campaigns" className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700">
                Browse Projects
              </Link>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default Profile;
