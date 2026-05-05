import React, { createContext, useState, useEffect, useCallback, useContext } from 'react';
import { getAllPurchases } from '../services/adminService';
import { updatePaymentStatus as updatePaymentStatusService, getPurchaseStats, createPurchase, getUserPurchaseHistory,getPersonalUserPurchaseHistory, grantAccess as grantAccessService, revokeAccess as revokeAccessService } from '../services/purchaseService';

export const PurchaseContext = createContext();
export const usePurchase = () => useContext(PurchaseContext);

export const PurchaseProvider = ({ children }) => {
  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [purchasePagination, setPurchasePagination] = useState({ page: 1, limit: 10, total: 0, pages: 1 });
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(false);
  const [statsError, setStatsError] = useState(null);

  const fetchPurchases = async (params = {}) => {
    setLoading(true);
    setError(null);
    try {
      const data = await getAllPurchases(params);
      setPurchases(data.data || []);
      setPurchasePagination(data.pagination || { page: 1, limit: 10, total: 0, pages: 1 });
    } catch (err) {
      setError(err);
      setPurchases([]);
      setPurchasePagination({ page: 1, limit: 10, total: 0, pages: 1 });
    } finally {
      setLoading(false);
    }
  };

  const updatePaymentStatusToContext = async (purchaseId, newStatus, options = {}) => {
    try {
      await updatePaymentStatusService(purchaseId, newStatus, options);
      await fetchPurchases({ page: purchasePagination.page, limit: purchasePagination.limit });
    } catch (err) {
      setError(err);
    }
  };

  useEffect(() => {
    fetchPurchases({ page: purchasePagination.page, limit: purchasePagination.limit });
  }, [purchasePagination.page, purchasePagination.limit]);

  // Fetch purchase stats (memoized)
  const fetchPurchaseStats = useCallback(async (startDate, endDate) => {
    setStatsLoading(true);
    setStatsError(null);
    try {
      //console.log(startDate, endDate);
      const res = await getPurchaseStats(startDate, endDate);
      setStats(res.data.data);
    } catch (err) {
      setStatsError(err);
      setStats(null);
    } finally {
      setStatsLoading(false);
    }
  }, []);

  // Post a new purchase (for checkout)
  const purchase = async (purchaseData) => {
    try {
      return await createPurchase(purchaseData);
    } catch (err) {
      throw err;
    }
  };

  const grantAccess = async ({ userId, bookIds, reason }) => {
    try {
      const res = await grantAccessService({ userId, bookIds, reason });
      return res.data;
    } catch (error) {
      throw error;
    }
  };

  const revokeAccess = async ({ userId, bookIds, reason }) => {
    try {
      const res = await revokeAccessService({ userId, bookIds, reason });
      return res.data;
    } catch (error) {
      throw error;
    }
  };

  const getUserPurchaseHistoryContext = async (userId) => {
    try {
      const res = await getUserPurchaseHistory(userId);
      //console.log(res.data);
      return res.data;
    } catch (err) {
      throw err;
    }
  };
const getPersonalUserPurchaseHistoryContext = useCallback(
  async () => {
    try {
      const res = await getPersonalUserPurchaseHistory();
      return res.data;
    } catch (err) {
      throw err;
    }
  },
  [] // empty array → reference stays stable
);

  return (
    <PurchaseContext.Provider value={{
      purchases,
      loading,
      error,
      fetchPurchases,
      updatePaymentStatusToContext,
      purchasePagination,
      setPurchasePagination,
      stats,
      statsLoading,
      statsError,
      fetchPurchaseStats,
      purchase,
  grantAccess,
  revokeAccess,
      getUserPurchaseHistory: getUserPurchaseHistoryContext,
      getPersonalUserPurchaseHistory: getPersonalUserPurchaseHistoryContext
    }}>
      {children}
    </PurchaseContext.Provider>
  );
};