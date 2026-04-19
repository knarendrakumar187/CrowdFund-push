import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const schema = yup.object().shape({
  title: yup.string().required('Title is required').max(150),
  shortDescription: yup.string().required('Short description is required').max(200),
  description: yup.string().required('Full story is required'),
  category: yup.string().required('Category is required'),
  goalAmount: yup.number().typeError('Goal must be a number').positive().integer().required('Goal amount is required').min(1),
  deadline: yup.date().typeError('Deadline must be a valid date').required('Deadline is required').min(new Date(), 'Deadline must be in the future'),
});

const CreateCampaign = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [tiers, setTiers] = useState([{ title: '', description: '', minAmount: 1, reward: '' }]);
  const [submitting, setSubmitting] = useState(false);

  const { register, handleSubmit, formState: { errors }, trigger } = useForm({
    resolver: yupResolver(schema)
  });

  const nextStep = async () => {
    let isValid = false;
    if (step === 1) isValid = await trigger(['title', 'shortDescription', 'category']);
    if (step === 2) isValid = await trigger(['description']);
    if (step === 3) isValid = await trigger(['goalAmount', 'deadline']);
    if (step === 4) isValid = validateTiers();

    if (isValid) setStep(step + 1);
  };

  const validateTiers = () => {
    return tiers.every(t => t.title && t.description && t.minAmount > 0 && t.reward);
  };

  const handleTierChange = (index, event) => {
    const values = [...tiers];
    values[index][event.target.name] = event.target.value;
    setTiers(values);
  };

  const addTier = () => {
    setTiers([...tiers, { title: '', description: '', minAmount: 1, reward: '' }]);
  };

  const removeTier = (index) => {
    const values = [...tiers];
    values.splice(index, 1);
    setTiers(values);
  };

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      // 1. Create campaign
      const campaignRes = await api.post('/campaigns', {
        ...data,
        status: 'draft',
      });
      const campaignId = campaignRes.data.data.campaign._id;

      // Add Tiers
      for (const tier of tiers) {
        if (tier.title && tier.minAmount > 0) {
          await api.post(`/campaigns/${campaignId}/tiers`, tier);
        }
      }

      toast.success('Campaign saved as draft!');
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create campaign');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen py-10">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="bg-white rounded-xl shadow border border-gray-100 p-8">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-gray-900">Start a new campaign</h1>
            <p className="text-gray-500">Step {step} of 4</p>
            {/* Progress Bar */}
            <div className="w-full bg-gray-200 h-2 mt-4 rounded-full">
              <div className="bg-primary-600 h-2 rounded-full transition-all duration-300" style={{ width: `${(step / 4) * 100}%` }}></div>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)}>
            
            {/* Step 1: Basics */}
            {step === 1 && (
              <div className="space-y-6">
                <h2 className="text-xl font-semibold">Basics</h2>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Project Title</label>
                  <input {...register('title')} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500" />
                  {errors.title && <p className="text-red-500 text-sm mt-1">{errors.title.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Short Description</label>
                  <textarea {...register('shortDescription')} rows="3" className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500" />
                  {errors.shortDescription && <p className="text-red-500 text-sm mt-1">{errors.shortDescription.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Category</label>
                  <select {...register('category')} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500">
                    <option value="">Select a category</option>
                    {['tech', 'art', 'music', 'film', 'games', 'food', 'community', 'fashion', 'health', 'education'].map(c => (
                      <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
                    ))}
                  </select>
                  {errors.category && <p className="text-red-500 text-sm mt-1">{errors.category.message}</p>}
                </div>
              </div>
            )}

            {/* Step 2: Story */}
            {step === 2 && (
              <div className="space-y-6">
                <h2 className="text-xl font-semibold">The Story</h2>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Detailed Description</label>
                  <p className="text-sm text-gray-500 mb-2">Tell potential backers all about your project. Why should they care?</p>
                  <textarea {...register('description')} rows="15" className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500" />
                  {errors.description && <p className="text-red-500 text-sm mt-1">{errors.description.message}</p>}
                </div>
              </div>
            )}

            {/* Step 3: Funding Goal */}
            {step === 3 && (
              <div className="space-y-6">
                <h2 className="text-xl font-semibold">Funding Goal</h2>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Goal Amount (USD)</label>
                  <div className="mt-1 relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <span className="text-gray-500 sm:text-sm">$</span>
                    </div>
                    <input type="number" {...register('goalAmount')} className="pl-7 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500" />
                  </div>
                  {errors.goalAmount && <p className="text-red-500 text-sm mt-1">{errors.goalAmount.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Campaign Deadline</label>
                  <input type="datetime-local" {...register('deadline')} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500" />
                  {errors.deadline && <p className="text-red-500 text-sm mt-1">{errors.deadline.message}</p>}
                </div>
              </div>
            )}

            {/* Step 4: Tiers */}
            {step === 4 && (
              <div className="space-y-6">
                <h2 className="text-xl font-semibold">Pledge Tiers</h2>
                <p className="text-sm text-gray-500">Offer rewards to incentivize backers.</p>
                
                {tiers.map((tier, index) => (
                  <div key={index} className="border p-4 rounded-lg relative">
                    {index > 0 && (
                       <button type="button" onClick={() => removeTier(index)} className="absolute top-2 right-2 text-red-500 text-sm hover:underline">Remove</button>
                    )}
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium">Tier Title</label>
                        <input type="text" name="title" value={tier.title} onChange={(e) => handleTierChange(index, e)} className="mt-1 block w-full border border-gray-300 rounded-md p-2" required/>
                      </div>
                      <div>
                        <label className="block text-sm font-medium">Min Amount ($)</label>
                        <input type="number" name="minAmount" value={tier.minAmount} onChange={(e) => handleTierChange(index, e)} className="mt-1 block w-full border border-gray-300 rounded-md p-2" min="1" required/>
                      </div>
                      <div className="col-span-2">
                        <label className="block text-sm font-medium">Description</label>
                        <textarea name="description" value={tier.description} onChange={(e) => handleTierChange(index, e)} className="mt-1 block w-full border border-gray-300 rounded-md p-2" rows="2" required></textarea>
                      </div>
                      <div className="col-span-2">
                        <label className="block text-sm font-medium">Reward specifics</label>
                        <input type="text" name="reward" value={tier.reward} onChange={(e) => handleTierChange(index, e)} className="mt-1 block w-full border border-gray-300 rounded-md p-2" required/>
                      </div>
                    </div>
                  </div>
                ))}
                <button type="button" onClick={addTier} className="text-primary-600 font-medium hover:underline">+ Add another tier</button>
              </div>
            )}

            <div className="mt-8 flex justify-between">
              {step > 1 && (
                <button type="button" onClick={() => setStep(step - 1)} className="px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">
                  Back
                </button>
              )}
              {step < 4 ? (
                <button type="button" onClick={nextStep} className="ml-auto px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700">
                  Continue
                </button>
              ) : (
                <button type="submit" disabled={submitting} className="ml-auto px-6 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 disabled:opacity-50">
                  {submitting ? 'Saving...' : 'Save & Publish Later'}
                </button>
              )}
            </div>

          </form>

        </div>
      </div>
    </div>
  );
};

export default CreateCampaign;
