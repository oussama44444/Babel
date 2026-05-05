import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import logo from '../assets/527777837_24541226105495790_7478196119908693796_n 1.png';

export default function NavBar() {

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();
  const hasUserToken = Boolean(localStorage.getItem('user_token'));

  const handleLogin = () => {
    navigate('/signup');
  };

  const handleRegister = () => {
    navigate('/signin');
  };

  return (
    <nav className="bg-[#FDDE5A] md:h-25 fixed top-0 left-0 w-full z-50">
      <div className="max-w-7xl mx-auto px-1 sm:px-4 lg:px-8">
        <div className="flex items-center h-12 sm:h-14 md:h-20">
          {/* Centered content */}
          <div className="flex flex-1 justify-center items-center">
            {/* Hamburger for mobile */}
            <div className="md:hidden flex items-center order-1">
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="text-white p-1 focus:outline-none"
              >
                {isMenuOpen ? (
                  <svg className="h-5 w-5 sm:h-6 sm:w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                ) : (
                  <svg className="h-5 w-5 sm:h-6 sm:w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                )}
              </button>
            </div>

            {/* Buttons */}
            {!hasUserToken && (
              <div className="flex flex-row items-center space-x-2 order-2">
                <button
                  onClick={handleLogin}
                  className="px-2 py-1.5 rounded-full font-medium text-white bg-blue-800 text-xs sm:text-sm md:text-md lg:text-md lg:h-14 lg:w-50"
                >
                  ابدأ التجربة المجانية
                </button>
                <button
                  onClick={handleRegister}
                  className="px-2 py-1.5 rounded-full font-medium text-black bg-blue-200 text-xs sm:text-sm md:text-md lg:text-md"
                >
                  دخول
                </button>
              </div>
            )}

            {/* Navigation links for desktop/tablet */}
            <div className="hidden md:flex items-center lg-pt-5 justify-center order-4">
              <div className="flex lg:text-xl text-black space-x-6 items-center">
                <NavLink
                  to="/about"
                  className={({ isActive }) => (isActive ? 'text-blue-600' : 'text-black')}
                >
                  من نحن
                </NavLink>
                <NavLink
                  to="/contact"
                  className={({ isActive }) => (isActive ? 'text-blue-600' : 'text-black')}
                >
                  تواصل معنا
                </NavLink>
                <NavLink
                  to="/services"
                  className={({ isActive }) => (isActive ? 'text-blue-600' : 'text-black')}
                >
                  خدماتنا
                </NavLink>
                {/* Logo before الرئيسية */}

                <NavLink
                  to="/"
                  className={({ isActive }) => (isActive ? 'text-blue-600' : 'text-black')}
                >
                  الرئيسية
                </NavLink>
              </div>
            </div>
          </div>
          {/* Logo on the right */}
          <div className="flex lg:mt-2 items-center justify-center rounded-full bg-yellow-100 border-2 border-yellow-300 w-12 h-12 md:w-[48px] md:h-[48px] lg:w-[80px] lg:h-[80px] ml-2" style={{marginLeft: 'auto'}}>
            <a href="/" className="flex items-center justify-center w-full h-full">
              <img src={logo} alt="Logo" className="w-10 h-10 md:w-[40px] md:h-[40px] lg:w-[64px] lg:h-[64px] object-contain" />
            </a>
          </div>
        </div>

        {isMenuOpen && (
          <div className="md:hidden bg-white rounded-lg relative z-50 shadow-lg mt-1 p-2 mx-1">
            <div className="flex flex-col space-y-1 sm:space-y-2">
              <Link
                to="/"
                className="text-gray-800 hover:text-teal-500 text-xs sm:text-sm px-2 py-1.5 rounded hover:bg-gray-100"
              >
                الرئيسية
              </Link>
              <Link
                to="/contact"
                className="text-gray-800 hover:text-teal-500 text-xs sm:text-sm px-2 py-1.5 rounded hover:bg-gray-100"
              >
                تواصل معنا
              </Link>
              <Link
                to="/services"
                className="text-gray-800 hover:text-teal-500 text-xs sm:text-sm px-2 py-1.5 rounded hover:bg-gray-100"
              >
                خدماتنا
              </Link>
              <Link
                to="/about"
                className="text-gray-800 hover:text-teal-500 text-xs sm:text-sm px-2 py-1.5 rounded hover:bg-gray-100"
              >
                من نحن
              </Link>
              {/* Buttons moved to yellow section above */}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}