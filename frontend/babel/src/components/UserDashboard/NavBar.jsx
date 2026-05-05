import { useState, useRef, useEffect } from "react";
import {
  FiShoppingBag,
  FiChevronDown,
  FiBell,
  FiSun,
  FiSearch,
  FiMenu,
  FiX,
} from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import prof from "../../assets/picture-profile-icon-male-icon-human-or-people-sign-and-symbol-free-vector.jpg";
import { useCart } from '../../contexts/CartContext';
import NotificationModel from "./NotificationModel.jsx";
import ProfileDropdown from "./ProfileDropdown.jsx";

export default function Navbar() {
  const { cart } = useCart();
  const [darkMode, setDarkMode] = useState(false);
  const [showNotification, setShowNotification] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const bellRef = useRef(null);
  const profileRef = useRef(null);

  const [user, setUser] = useState({
    name: localStorage.getItem("user_name") || "تلميذ",
    email: localStorage.getItem("user_email") || "تلميذ@gmail.com",
    picture: prof,
  });
  const navigate = useNavigate();

  // Close menus on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (bellRef.current && !bellRef.current.contains(event.target)) {
        setShowNotification(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setShowProfile(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    // Remove user_token from localStorage
    localStorage.removeItem("user_token");
    // Navigate to /signin and replace history
    navigate("/signin", { replace: true });
  };

  return (
    <nav className="bg-blue-800 text-white relative">
      <div className="flex items-center h-20 justify-between px-4 py-2">
        {/* Mobile menu button */}
        <div className="flex items-center md:hidden">
          <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            {mobileMenuOpen ? <FiX className="w-7 h-7" /> : <FiMenu className="w-7 h-7" />}
          </button>
        </div>

        {/* Left section - Profile (desktop) */}
        <div className="hidden md:flex items-center gap-2">
          <img
            src={user.picture}
            alt="Profile"
            className="w-10 h-10 rounded-full object-cover"
          />

          <div ref={profileRef} className="relative flex items-center gap-1">
            <div className="flex flex-col leading-tight">
              <span className="text-sm truncate w-24">{user.name}</span>
              <span className="text-md text-gray-200 w-24">{user.email}</span>
            </div>

            <FiChevronDown
              className="w-7 h-7 lg:translate-x-10 cursor-pointer"
              onClick={() => setShowProfile((prev) => !prev)}
            />

            {showProfile && (
              <div className="absolute right-0 mt-2  md:translate-x-50 md:translate-y-25 z-50">
                <ProfileDropdown user={user} onLogout={handleLogout} />
              </div>
            )}
          </div>
        </div>

        {/* Right section - Icons (desktop) */}
        <div className="hidden md:flex items-center gap-6 relative z-10">
          <div className="relative">
            <FiShoppingBag
              className="w-7 h-7 cursor-pointer"
              onClick={() => navigate('/checkout')}
            />
            {cart.length > 0 && (
              <span className="absolute -top-2 -right-2 bg-blue-200 text-black text-xs font-bold px-2 py-0.5 rounded-full shadow-lg">
                {cart.reduce((sum, item) => sum + item.quantity, 0)}
              </span>
            )}
          </div>

          <div ref={bellRef} className="relative">
            <FiBell
              className="w-7 h-7 cursor-pointer"
              onClick={() => setShowNotification((prev) => !prev)}
            />
            {showNotification && (
              <div className="absolute right-0 mt-2 z-50">
                <NotificationModel closeModal={() => setShowNotification(false)} />
              </div>
            )}
          </div>

        </div>

        {/* Center - Search bar */}
        <div className=" mr-10 lg:w-170  -translate-x-2 h-12 rounded-xl bg-white mx-4">
          <div className="relative">
            <input
              type="text"
              placeholder="...ابحث هنا"
              className="w-full rounded-xl text-right pr-13 pb-1 h-12 text-md text-black"
            />
            <span className="absolute right-3 top-2.5 text-gray-500">
              <FiSearch className="w-6 h-6" />
            </span>
          </div>
        </div>
      </div>

      {/* Mobile dropdown menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-blue-700 px-4 py-3 space-y-4">
          {/* Profile */}
          <div ref={profileRef} className="flex items-center gap-2 relative">
            <img src={user.picture} alt="Profile" className="w-10 h-10 rounded-full object-cover" />
            <div className="flex flex-col">
              <span className="text-sm">{user.name}</span>
              <span className="text-xs text-gray-200">{user.email}</span>
            </div>

            <FiChevronDown
              className="w-7 h-7 cursor-pointer"
              onClick={() => setShowProfile((prev) => !prev)}
            />
            {showProfile && (
              <div className="absolute translate-y-30 right-0 mt-2 z-50">
                <ProfileDropdown user={user} onLogout={handleLogout} />
              </div>
            )}
          </div>

          {/* Icons */}
          <div className="flex items-center gap-6">
            <div className="relative">
              <FiShoppingBag
                className="w-7 h-7 cursor-pointer"
                onClick={() => navigate('/checkout')}
              />
              {cart.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-blue-200 text-black text-xs font-bold px-2 py-0.5 rounded-full shadow-lg">
                  {cart.reduce((sum, item) => sum + item.quantity, 0)}
                </span>
              )}
            </div>

            <div ref={bellRef} className="relative">
              <FiBell
                className="w-7 h-7 cursor-pointer"
                onClick={() => setShowNotification((prev) => !prev)}
              />
              {showNotification && (
                <div className="absolute right-0 mt-2 z-50">
                  <NotificationModel closeModal={() => setShowNotification(false)} />
                </div>
              )}
            </div>

          </div>
        </div>
      )}
    </nav>
  );
}
