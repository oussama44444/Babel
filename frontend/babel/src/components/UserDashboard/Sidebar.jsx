import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { FiMenu, FiX } from 'react-icons/fi';
import logo from '../../assets/44555e1c43b7ed44dd6b20f321bf2e4161e3afb5.png';
import bell from '../../assets/Capture_d_écran_2025-08-14_010644-removebg-preview.png';
import bosole from '../../assets/Capture_d_écran_2025-08-14_010707-removebg-preview.png';
import list from '../../assets/Capture_d_écran_2025-08-14_010817-removebg-preview.png';
import bag from '../../assets/Capture_d_écran_2025-08-14_010915-removebg-preview.png';
import fire from '../../assets/Capture_d_écran_2025-08-14_012003-removebg-preview.png';
import settings from '../../assets/Capture_d_écran_2025-08-14_010839-removebg-preview.png';

export default function Sidebar({ activeSection, setActiveSection }) {
  const activeClass = "bg-teal-400 opacity-80";
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const toggleSidebar = () => setIsOpen(!isOpen);

  const handleSectionClick = (section) => {
    setActiveSection(section);
    setIsOpen(false);
  };

  return (
    <>
      {/* Burger Menu Button - Only visible on small/medium */}
      <button
        onClick={toggleSidebar}
        className="lg:hidden fixed top-4 right-1 z-50 pt-1 w-8 h-8 rounded-md bg-blue-800 text-white hover:bg-blue-700"
      >
        {isOpen ? <FiX size={24} /> : <FiMenu size={24} />}
      </button>

      {/* Sidebar */}
      <div
        className={`fixed right-0 top-0 h-screen overflow-y-auto overflow-x-hidden bg-blue-800 shadow-lg border-l border-gray-200 flex flex-col z-40 transform transition-transform duration-300
          ${isOpen ? 'translate-x-0' : 'translate-x-full'} 
          lg:translate-x-0
          ${isHovered ? 'w-72 lg:w-85' : 'w-16'}
        `}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        style={{ transition: 'width 0.3s' }}
      >
        <div className={`px-2 md:px-4 pt-0 pb-4 md:pb-6 flex flex-col h-full transition-all duration-300 ${isHovered ? '' : 'items-center'}`}>
          {/* Logo Section */}
          <div className={`relative flex flex-col items-center ${isHovered ? '-mt-2 md:-mt-3' : 'mt-10'}`}>
            <div className="relative flex items-center justify-center">
              <div className={`bg-blue-200 ${isHovered ? 'w-14 h-14 md:w-18 md:h-18' : 'w-12 h-12'} opacity-60 rounded-full absolute`}></div>
              <img 
                src={logo}
                alt="Logo"
                className={`object-fit ${isHovered ? 'w-20 h-20 md:w-28 md:h-28' : 'w-16 h-16'} ml-1 relative z-10`}
              />
            </div>
          </div>

          {/* Navigation Links */}
          <ul className="flex-1 space-y-2 md:space-y-3 mt-1 md:mt-2">
            <button
              onClick={() => handleSectionClick('dashboard')}
              className={`flex flex-row-reverse w-full h-8 md:h-10 pr-2 md:pr-4 transition duration-700 cursor-pointer rounded-xl gap-1 hover:bg-teal-400 hover:opacity-80 items-center ${
                activeSection === 'dashboard' ? activeClass : ""
              }`}
            >
              <div className="grid grid-cols-2 w-4 h-4 md:w-5 md:h-5 ml-2 md:ml-4">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="border border-white rounded-full"></div>
                ))}
              </div>
              {isHovered && (
                <span className="text-white text-xs md:text-base ml-1 md:ml-3 p-0.5 md:p-1">الرئيسية</span>
              )}
            </button>

            <button 
              onClick={() => handleSectionClick('notification')}
              className={`flex flex-row-reverse w-full h-8 md:h-10 pr-2 md:pr-4 transition duration-700 cursor-pointer rounded-xl gap-1 hover:bg-teal-400 hover:opacity-80 items-center ${
                activeSection === 'notification' ? activeClass : ""
              }`}
            >
              <div className="w-5 h-5 ml-2 md:ml-4">
                <img src={bell} alt="Notifications" className="w-full h-full" />
              </div>
              {isHovered && (
                <span className="text-white text-xs md:text-base ml-1 md:ml-3 p-0.5 md:p-1">اشعارات</span>
              )}
            </button>

            <button 
              onClick={() => handleSectionClick('explore')}
              className={`flex flex-row-reverse w-full h-8 md:h-10 pr-2 md:pr-4 transition duration-700 cursor-pointer rounded-xl gap-1 hover:bg-teal-400 hover:opacity-80 items-center ${
                activeSection === 'explore' ? activeClass : ""
              }`}
            >
              <div className="w-5 h-5 ml-2 md:ml-4">
                <img src={bosole} alt="Discover" className="w-full h-full" />
              </div>
              {isHovered && (
                <span className="text-white text-xs md:text-base ml-1 md:ml-3 p-0.5 md:p-1">اكتشف</span>
              )}
            </button>

            <button 
              onClick={() => handleSectionClick('letter')}
              className={`flex flex-row-reverse w-full h-8 md:h-10 pr-2 md:pr-4 transition duration-700 cursor-pointer rounded-xl gap-1 hover:bg-teal-400 hover:opacity-80 items-center ${
                activeSection === 'letter' ? activeClass : ""
              }`}
            >
              <div className="w-5 h-5 ml-2 md:ml-4">
                <img src={list} alt="Reports" className="w-full h-full" />
              </div>
              {isHovered && (
                <span className="text-white text-xs md:text-base ml-1 md:ml-3 p-0.5 md:p-1">التقارير</span>
              )}
            </button>

            <button 
              onClick={() => handleSectionClick('shop')}
              className={`flex flex-row-reverse w-full h-8 md:h-10 pr-2 mb-5 md:pr-4 hover:bg-teal-400 transition duration-700 cursor-pointer hover:opacity-80 rounded-xl gap-1 items-center ${
                activeSection === 'shop' ? activeClass : ''
              }`}
            >
              <div className="w-5 h-5 ml-2 md:ml-4">
                <img src={bag} alt="Shopping" className="w-full h-full" />
              </div>
              {isHovered && (
                <span className="text-white text-xs md:text-base ml-1 md:ml-3 p-0.5 md:p-1">تسوق</span>
              )}
            </button>
          </ul>

          <button 
            onClick={() => handleSectionClick('settings')}
            className={`flex flex-row-reverse w-full h-8 md:h-10 pr-2 md:pr-4 transition duration-700 cursor-pointer rounded-xl gap-1 hover:bg-teal-400 hover:opacity-80 items-center mb-1 ${
              activeSection === 'settings' ? activeClass : ""
            }`}
          >
            <div className="w-5 h-5 ml-2 md:ml-4">
              <img src={settings} alt="Settings" className="w-full h-full" />
            </div>
            {isHovered && (
              <span className="text-white text-xs md:text-base ml-1 md:ml-3 p-0.5 md:p-1">الاعدادات</span>
            )}
          </button>
        </div>
      </div>
    </>
  );
}
