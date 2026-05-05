import React, { createContext, useContext, useState, useEffect } from 'react';
import PackService from '../services/packService';

const PackContext = createContext();

export const usePack = () => {
  const context = useContext(PackContext);
  if (!context) {
    throw new Error('usePack must be used within a PackProvider');
  }
  return context;
};

export const PackProvider = ({ children }) => {
  const [packs, setPacks] = useState([]);
  const [featuredPacks, setFeaturedPacks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({});
  const [packPagination, setPackPagination] = useState({});

  // Fetch all packs (for admin)
  const fetchAllPacks = async (page = 1, filters = {}) => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await PackService.getAllPacks(page, 10);
      
      if (data.success) {
        setPacks(data.data);
        setPagination(data.pagination);
        setPackPagination(data.pagination);
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Fetch packs for users (public)
  const fetchPacksForUser = async (page = 1, limit = 10, filters = {}) => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await PackService.getPacksForUser(page, limit);
      
      if (data.success) {
        setPacks(data.data);
        setPagination(data.pagination);
        setPackPagination(data.pagination);
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Fetch featured packs
  const fetchFeaturedPacks = async () => {
    try {
      const data = await PackService.getFeaturedPacks();
      
      if (data.success) {
        setFeaturedPacks(data.data);
      }
    } catch (err) {
      console.error('Error fetching featured packs:', err);
    }
  };

  // Get pack by ID
  const getPackById = async (packId) => {
    try {
      const data = await PackService.getPackById(packId);
      
      if (data.success) {
        return data.data;
      } else {
        throw new Error(data.message);
      }
    } catch (err) {
      throw new Error(err.message);
    }
  };

  // Create pack (admin only)
  const createPack = async (packData) => {
    try {
      // PackService.createPack expects FormData
      const result = await PackService.createPack(packData);
      return result;
    } catch (err) {
      throw new Error(err.message);
    }
  };

  // Update pack (admin only)
  const updatePack = async (packId, packData) => {
    try {
      // PackService.updatePack expects FormData
      const result = await PackService.updatePack(packId, packData);
      return result;
    } catch (err) {
      throw new Error(err.message);
    }
  };

  // Delete pack (admin only)
  const deletePack = async (packId) => {
    try {
      const result = await PackService.deletePack(packId);
      return result;
    } catch (err) {
      throw new Error(err.message);
    }
  };

  // Search packs
  const searchPacks = async (searchTerm, options = {}) => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await PackService.searchPacks(searchTerm, options.page || 1, options.limit || 12);
      
      if (data.success) {
        setPacks(data.data);
        setPagination(data.pagination);
        setPackPagination(data.pagination);
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const value = {
    packs,
    featuredPacks,
    loading,
    error,
  pagination,
  packPagination,
    fetchAllPacks,
    fetchPacksForUser,
    fetchFeaturedPacks,
    getPackById,
    createPack,
    updatePack,
    deletePack,
    searchPacks,
    setPacks,
    setError
  };

  return (
    <PackContext.Provider value={value}>
      {children}
    </PackContext.Provider>
  );
};

export default PackContext;
