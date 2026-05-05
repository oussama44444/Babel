import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import Sidebar from '../../components/UserDashboard/Sidebar';
import NavBar from '../../components/UserDashboard/NavBar';
import DashBoardContent from '../../components/UserDashboard/DashboardContent';
import UserNotificationPage from './NotificationPage';
import UserLetterPage from './LetterPage';
import UserExplorePage from './ExplorePage';
import UserShopPage from './ShopPage';
import UserSettingsPage from './SettingsPage';

export default function DashBoard() {
  const location = useLocation();
  const [activeSection, setActiveSection] = useState('dashboard');

  // Update section if navigated with state
  useEffect(() => {
    if (location.state?.section) {
      setActiveSection(location.state.section);
    }
  }, [location.state]);

  const renderContent = () => {
    switch (activeSection) {
      case 'notification':
        return <UserNotificationPage />;
      case 'letter':
        return <UserLetterPage />;
      case 'explore':
        return <UserExplorePage />;
      case 'shop':
        return <UserShopPage />;
      case 'settings':
        return <UserSettingsPage />;
      default:
        return <DashBoardContent />;
    }
  };

  return (
    <div className="relative h-screen w-full">
      <Sidebar activeSection={activeSection} setActiveSection={setActiveSection} />
      <div className="w-full h-full flex flex-col">
        <NavBar />
        <div style={{ flex: 1, padding: '32px 40px' }}>
          {renderContent()}
        </div>
      </div>
    </div>
  );
}
