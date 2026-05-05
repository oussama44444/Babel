import { FiLogOut } from "react-icons/fi";

export default function ProfileDropdown({ user, onLogout }) {
  return (
    <div className="bg-cyan-600 rounded-xl p-4 w-72 h-40 text-white shadow-lg">
      {/* Profile Section */}
      <div className="flex items-center gap-3">
        <img
          src={user?.picture || "/default-avatar.png"}
          alt="Profile"
          className="w-12 h-12 rounded-full object-cover"
        />
        <div className="flex flex-col">
          <span className="text-lg font-semibold">{user?.name}</span>
          <span className="text-sm text-gray-200">{user?.email}</span>
        </div>
      </div>

      {/* Divider */}
      <hr className="border-gray-300 my-3" />

      {/* Logout Button */}
      <button
        onClick={onLogout}
        className="flex items-center  translate-x-30 translate-y-5 text-white cursor-pointer hover:text-gray-200 transition"
      >
        <FiLogOut className="w-5 h-5 translate-x-30  " />
        تسجيل الخروج
      </button>
    </div>
  );
}
