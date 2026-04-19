import React, { createContext, useState, useContext } from 'react';
import api from '../api/axios';

export const CampaignContext = createContext();

export const CampaignProvider = ({ children }) => {
  const [globalCampaigns, setGlobalCampaigns] = useState([]);
  const [loading, setLoading] = useState(false);

  // A helper function to fetch campaigns that could be shared
  const fetchCampaigns = async (params = '') => {
    setLoading(true);
    try {
      const { data } = await api.get(`/campaigns${params}`);
      setGlobalCampaigns(data.data.campaigns);
      return data.data;
    } catch (error) {
      console.error(error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  return (
    <CampaignContext.Provider value={{ globalCampaigns, loading, fetchCampaigns }}>
      {children}
    </CampaignContext.Provider>
  );
};

export const useCampaign = () => {
  return useContext(CampaignContext);
};
