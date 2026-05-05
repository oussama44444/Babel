import React, { createContext, useContext, useState, useContext as useReactContext } from 'react';
import { updateAdminProfile, resetAdminPassword, getAdminProfile } from '../services/adminService';


const AdminContext = createContext();


export const AdminProvider = ({ children, adminToken, setAdminToken }) => {
  const [selectedSection, setSelectedSection] = useState('user');

  // Admin sign-in function
  const signIn = async (email, password) => {
    const result = await import('../services/adminService').then(mod => mod.signIn(email, password));
    if (result.mytoken) {
      localStorage.setItem('admin_token', result.mytoken);
      setAdminToken(result.mytoken);
      return { success: true, email: result.email, name: result.name };
    } else {
      return { success: false, error: result.error || 'Email ou mot de passe incorrect' };
    }
  };

  // Admin sign-out function
  const signOut = () => {
    localStorage.removeItem('admin_token');
    setAdminToken(null);
  };

  // Update admin profile function
  const updateProfile = async (updateData) => {
    return await updateAdminProfile(updateData);
  };

  const fetchAdminProfile = async () => {
    return await getAdminProfile();
  };
  // Reset admin password function
  const resetPassword = async (email, newPassword) => {
    const result = await resetAdminPassword(email, newPassword);
    return result;
  };

  return (
    <AdminContext.Provider value={{
      selectedSection,
      setSelectedSection,
      updateProfile,
      resetPassword,
      signIn,
      signOut,
      fetchAdminProfile,
      adminToken
    }}>
      {children}
    </AdminContext.Provider>
  );
};

export const useAdmin = () => useContext(AdminContext);
