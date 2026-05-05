import React, { useState } from 'react';
import AdminDrawer from '../../components/AdminDrawer';
import DashboardHome from './DashboardHome';
import UserManagement from './UserManagement';
import PurchaseManagement from './PurchaseManagement';
import VideoManagement from './VideoManagement';
import BookManagement from './BookManagement';
import PackManagement from './PackManagement';
import AdminNavbar from "../../components/AdminNavbar";
import ParametresPage from './ParametresPage';
import PdfManagement from './PDFManagement';
import AccessManagement from './AccessManagement';

import { useLocation } from 'react-router-dom';

const AdminDashboard = () => {
  const [selected, setSelected] = useState('user');
  const location = useLocation();
  const email = location.state?.email || '';
  const name = location.state?.name || '';

  const renderContent = () => {
    switch (selected) {
      case 'dashboard':
        return <DashboardHome email={email} name={name} />;
      case 'user':
        return <UserManagement />;
      case 'purchase':
        return <PurchaseManagement />;
      case 'video':
        return <VideoManagement />;
      case 'book':
        return <BookManagement />;
      case 'pack':
        return <PackManagement />;
      case 'parametres':
        return <ParametresPage />;
      case 'pdf':
        return <PdfManagement />;
      case 'access':
        return <AccessManagement />;
      default:
        return <DashboardHome  name={name} />;
    }
  };

  return (
    <>
      <AdminNavbar email={email} name={name} />
      <div style={{ display: 'flex', background: '#F6F8FA', minHeight: '100vh' }}>
        <AdminDrawer onSelect={setSelected} selected={selected} />
        <div style={{ flex: 1, marginLeft: 50, padding: '32px 40px' }}>
          {renderContent()}
        </div>
      </div>
    </>
  );
};

export default AdminDashboard;
