
import axios from 'axios';
import API_URL from '../params'

function getAdminHeaders() {
  const token =  localStorage.getItem('admin_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}
function getAuthHeaders() {
  const userToken = localStorage.getItem('user_token');
  return userToken ? { Authorization: `Bearer ${userToken}` } : {};
}
export const updatePaymentStatus = async (purchaseId, payment_status, options = {}) => {
  // options can include transactionId, reason, etc.
  return axios.put(
    `${API_URL}/purchases/${purchaseId}/payment-status`,
    {
      payment_status,
      ...options
    },
    { headers: getAdminHeaders() }
  );
};

// ...other purchase-related functions can be added here

export const getPurchaseStats = async (startDate, endDate) => {
  const params = {};
  if (startDate) params.startDate = startDate;
  if (endDate) params.endDate = endDate;
  const query = new URLSearchParams(params).toString();
  return axios.get(
    `${API_URL}/purchases/stats/overview${query ? `?${query}` : ''}`,
    { headers: getAdminHeaders() }
  );
};

export const createPurchase = async (purchaseData) => {
  const response = await axios.post(`${API_URL}/purchases`, purchaseData, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem('user_token')}`,
    },
  });
  return response.data;
};

export const grantAccess = async ({ userId, bookIds, reason }) => {
  return axios.post(
    `${API_URL}/purchases/grant-access`,
    { userId, bookIds, reason },
    { headers: getAdminHeaders() }
  );
};
export const revokeAccess = async ({ userId, bookIds, reason }) => {
      try {
        const response = await axios.post(
          `${API_URL}/purchases/revoke-access`,
          { userId, bookIds, reason },
          { headers: getAdminHeaders() }
        );
        return response.data;
      } catch (error) {
        throw new Error(error.response?.data?.message || 'Failed to revoke access');
      }
    }
export const getUserPurchaseHistory = async (userId) => {
  return axios.get(`${API_URL}/purchases/history/${userId}`, {
    headers: getAdminHeaders()
  });
};

export const getPersonalUserPurchaseHistory = async () => {
  return axios.get(`${API_URL}/purchases/user-history`, {
    headers: getAuthHeaders()
  });
};