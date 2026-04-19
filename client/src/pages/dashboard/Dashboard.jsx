import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import { BarChart, DollarSign, Users, Plus, Edit2, Play, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const res = await api.get('/users/me/dashboard');
      setData(res.data.data);
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
        setLoading(false);
    }
  };

  const publishCampaign = async (id) => {
    try {
      await api.put(`/campaigns/${id}`, { status: 'active' });
      toast.success('Campaign published successfully!');
      fetchDashboard();
    } catch (error) {
      toast.error('Failed to publish campaign');
    }
  };

  const deleteCampaign = async (id) => {
    if (window.confirm('Are you sure you want to delete this campaign?')) {
      try {
        await api.delete(`/campaigns/${id}`);
        toast.success('Campaign deleted');
        fetchDashboard();
      } catch (error) {
        toast.error('Failed to delete campaign');
      }
    }
  };

  if (loading) {
     return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div></div>;
  }

  const { stats, campaigns, recentPledges } = data;

  return (
    <div className="bg-gray-50 min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-display font-bold text-gray-900">Creator Dashboard</h1>
            <p className="mt-1 text-gray-500">Manage your campaigns and track funding progress.</p>
          </div>
          <Link to="/dashboard/create" className="mt-4 md:mt-0 flex items-center gap-2 bg-primary-600 text-white px-5 py-2.5 rounded-lg font-medium hover:bg-primary-700 transition">
            <Plus className="w-5 h-5" /> Create Campaign
          </Link>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex items-center">
            <div className="p-3 rounded-full bg-green-100 text-green-600 mr-4">
              <DollarSign className="w-8 h-8" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Total Raised</p>
              <p className="text-3xl font-bold text-gray-900">${stats.totalRaised.toLocaleString()}</p>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex items-center">
            <div className="p-3 rounded-full bg-blue-100 text-blue-600 mr-4">
              <BarChart className="w-8 h-8" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Campaigns</p>
              <p className="text-3xl font-bold text-gray-900">{stats.totalCampaigns}</p>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex items-center">
            <div className="p-3 rounded-full bg-purple-100 text-purple-600 mr-4">
              <Users className="w-8 h-8" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Total Backers</p>
              <p className="text-3xl font-bold text-gray-900">{stats.totalBackers}</p>
            </div>
          </div>
        </div>

        {/* Campaigns List */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden mb-10">
          <div className="px-6 py-5 border-b border-gray-100">
            <h2 className="text-lg font-bold text-gray-900">Your Campaigns</h2>
          </div>
          {campaigns.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm whitespace-nowrap">
                <thead className="bg-gray-50 text-gray-500">
                  <tr>
                    <th className="px-6 py-4 font-medium uppercase tracking-wider">Campaign</th>
                    <th className="px-6 py-4 font-medium uppercase tracking-wider">Status</th>
                    <th className="px-6 py-4 font-medium uppercase tracking-wider">Raised</th>
                    <th className="px-6 py-4 font-medium uppercase tracking-wider">Deadline</th>
                    <th className="px-6 py-4 font-medium uppercase tracking-wider text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {campaigns.map(c => (
                    <tr key={c._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <Link to={`/campaigns/${c.slug}`} className="font-semibold text-gray-900 hover:text-primary-600">
                          {c.title}
                        </Link>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium uppercase tracking-wider ${
                          c.status === 'active' ? 'bg-green-100 text-green-800' :
                          c.status === 'draft' ? 'bg-gray-100 text-gray-800' :
                          c.status === 'funded' ? 'bg-blue-100 text-blue-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {c.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-medium text-gray-900">${c.raisedAmount.toLocaleString()}</div>
                        <div className="text-xs text-gray-500">of ${c.goalAmount.toLocaleString()}</div>
                      </td>
                      <td className="px-6 py-4 text-gray-500">
                        {new Date(c.deadline).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 flex justify-end space-x-3">
                         {c.status === 'draft' && (
                          <button onClick={() => publishCampaign(c._id)} className="text-green-600 hover:text-green-900 flex items-center">
                            <Play className="w-4 h-4 mr-1" /> Publish
                          </button>
                        )}
                        <button className="text-blue-600 hover:text-blue-900 flex items-center hidden">
                          <Edit2 className="w-4 h-4 mr-1" /> Edit
                        </button>
                        <button onClick={() => deleteCampaign(c._id)} className="text-red-600 hover:text-red-900 flex items-center">
                          <Trash2 className="w-4 h-4 mr-1" /> Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-8 text-center text-gray-500">You haven't created any campaigns yet.</div>
          )}
        </div>

        {/* Recent Pledges */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
           <div className="px-6 py-5 border-b border-gray-100">
            <h2 className="text-lg font-bold text-gray-900">Recent Backers</h2>
          </div>
          {recentPledges.length > 0 ? (
            <ul className="divide-y divide-gray-100">
              {recentPledges.map(pledge => (
                <li key={pledge._id} className="p-6 flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center font-bold">
                    {pledge.backer?.name?.charAt(0) || 'A'}
                  </div>
                  <div className="flex-grow">
                    <p className="text-sm font-medium text-gray-900">
                      {pledge.anonymous ? 'Anonymous' : pledge.backer?.name} <span className="text-gray-500 font-normal">backed</span> {pledge.campaign?.title}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">{new Date(pledge.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div className="font-bold text-green-600">+${pledge.amount}</div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="p-8 text-center text-gray-500">No backers yet. Keep promoting your campaigns!</div>
          )}
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
