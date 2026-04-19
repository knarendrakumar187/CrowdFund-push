import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import { Shield, Trash2, Ban } from 'lucide-react';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
  const [users, setUsers] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    try {
      const [usersRes, campaignsRes] = await Promise.all([
        api.get('/users'),
        api.get('/campaigns?status=all&limit=100')
      ]);
      setUsers(usersRes.data.data.users);
      setCampaigns(campaignsRes.data.data.campaigns);
    } catch (error) {
      toast.error('Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  const suspendCampaign = async (id, currentStatus) => {
    try {
      const newStatus = currentStatus === 'suspended' ? 'active' : 'suspended';
      await api.put(`/campaigns/${id}`, { status: newStatus });
      toast.success(`Campaign ${newStatus}`);
      fetchAdminData();
    } catch (error) {
      toast.error('Failed to update campaign');
    }
  };

  const deleteUser = async (id) => {
    if (window.confirm('Are you certain you want to delete this user? This action cannot be undone.')) {
      try {
        await api.delete(`/users/${id}`);
        toast.success('User deleted');
        fetchAdminData();
      } catch (error) {
        toast.error('Failed to delete user');
      }
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div></div>;

  return (
    <div className="bg-gray-50 min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="flex items-center gap-3 mb-8">
          <Shield className="w-8 h-8 text-primary-600" />
          <h1 className="text-3xl font-display font-bold text-gray-900">Admin Panel</h1>
        </div>

        {/* Users Section */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden mb-10">
          <div className="px-6 py-5 border-b border-gray-100">
            <h2 className="text-xl font-bold text-gray-900">Platform Users</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-gray-50 text-gray-500">
                <tr>
                  <th className="px-6 py-4 font-medium uppercase tracking-wider">Name</th>
                  <th className="px-6 py-4 font-medium uppercase tracking-wider">Email</th>
                  <th className="px-6 py-4 font-medium uppercase tracking-wider">Role</th>
                  <th className="px-6 py-4 font-medium uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {users.map(u => (
                  <tr key={u._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium text-gray-900">{u.name}</td>
                    <td className="px-6 py-4 text-gray-500">{u.email}</td>
                    <td className="px-6 py-4 text-gray-500 capitalize">{u.role}</td>
                    <td className="px-6 py-4 flex justify-end space-x-3">
                      <button 
                        onClick={() => deleteUser(u._id)} 
                        disabled={u.role === 'admin'}
                        className="text-red-600 hover:text-red-900 flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Trash2 className="w-4 h-4 mr-1" /> Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Campaigns Section */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-6 py-5 border-b border-gray-100">
            <h2 className="text-xl font-bold text-gray-900">All Campaigns</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-gray-50 text-gray-500">
                <tr>
                  <th className="px-6 py-4 font-medium uppercase tracking-wider">Title</th>
                  <th className="px-6 py-4 font-medium uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 font-medium uppercase tracking-wider">Creator</th>
                  <th className="px-6 py-4 font-medium uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {campaigns.map(c => (
                  <tr key={c._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium text-gray-900 truncate max-w-xs">{c.title}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium uppercase tracking-wider ${
                          c.status === 'active' ? 'bg-green-100 text-green-800' :
                          c.status === 'suspended' ? 'bg-red-100 text-red-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                        {c.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-500">{c.creator?.name || 'Unknown'}</td>
                    <td className="px-6 py-4 flex justify-end space-x-3">
                      <button 
                        onClick={() => suspendCampaign(c._id, c.status)} 
                        className={`${c.status === 'suspended' ? 'text-green-600 hover:text-green-900' : 'text-orange-600 hover:text-orange-900'} flex items-center`}
                      >
                        <Ban className="w-4 h-4 mr-1" /> {c.status === 'suspended' ? 'Unsuspend' : 'Suspend'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
};

export default AdminDashboard;
