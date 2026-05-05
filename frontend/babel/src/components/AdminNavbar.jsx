import React, { useState } from 'react';

const AdminNavbar = ({ email }) => {
  const [theme, setTheme] = useState('light');
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleThemeToggle = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
    // You can add logic here to actually change the app theme
  };

  const handleDropdown = () => {
    setDropdownOpen(!dropdownOpen);
  };

  const navigate = window.location ? null : undefined;
  const handleDisconnect = () => {
    localStorage.removeItem('admin_token');
    window.location.replace('/admin/signin'); // Prevent back navigation
  };
  return (
    <nav className="fixed top-0 left-0 w-full z-50 flex items-center bg-[#0052b4] px-4 py-2 h-[41px] text-white">
      <div className="flex items-center w-full justify-between">
        {/* Center: Search */}
        <div className="flex-1 flex justify-center">
          <div className=" bg-white" style={{ borderRadius: '6px' }}>
            <input
              type="text"
              placeholder="Recherche..."
              className="w-[600px] px-2 py-1 outline-none border-none text-black"
              style={{ borderRadius: '6px' }}
            />
          </div>
        </div>
        {/* Right: Profile, Notification, Theme & Dropdown */}
        <div className="flex items-center ml-6 relative gap-4">
          <button className="text-lg cursor-pointer" title="Notifications">
            {/* Heroicons Bell */}
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
          </button>
          <button className="text-lg cursor-pointer" title="Toggle theme" onClick={handleThemeToggle}>
            {theme === 'light' ? (
              // Heroicons Sun
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2m0 14v2m9-9h-2M5 12H3m15.364-6.364l-1.414 1.414M6.05 17.95l-1.414 1.414M17.95 17.95l-1.414-1.414M6.05 6.05L4.636 7.464" />
                <circle cx="12" cy="12" r="5" stroke="currentColor" strokeWidth="1.5" fill="none" />
              </svg>
            ) : (
              // Heroicons Moon
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 12.79A9 9 0 1111.21 3a7.5 7.5 0 009.79 9.79z" />
              </svg>
            )}
          </button>
          <img
            src="https://randomuser.me/api/portraits/men/1.jpg"
            alt="Profile"
            className="w-7 h-7 rounded-full mr-2"
          />
          <span className="mr-2 text-sm max-w-[120px] overflow-hidden text-ellipsis whitespace-nowrap"> {email ? `${email}` : ''}</span>
          <button className="text-base ml-1" onClick={handleDropdown}>
            &#9662;
          </button>
          {dropdownOpen && (
            <div className="absolute right-0 top-10 bg-white text-black rounded shadow-md min-w-[120px] z-10">
              <button className="block w-full text-left px-4 py-2 hover:bg-gray-100" onClick={handleDisconnect}>
                Déconnexion
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default AdminNavbar;
