import React from "react";
import { useNavigate } from "react-router-dom";
export default function NotificationModel({ closeModal }) {
  const navigate = useNavigate();

  const handleClick = () => {
    closeModal(); // close the notification modal
    navigate("/user/dashboard", { state: { section: "notification" } });
  };

  return (
    <div className="bg-cyan-600 text-white rounded-xl p-6 w-80">
      <h2 className="text-xl font-bold mb-4 text-right">تحديثات</h2>
      <hr />
      <div>
        <p className="font-semibold text-right mb-2">
          :الجديد <span>💡</span>
        </p>
        <p className="text-sm mb-4 text-right">
          اكتشف الجديد! لقد أضفنا لك كتبًا وفيديوهات تعليمية مميزة تناسب اهتماماتك
        </p>
        <button
          className="bg-yellow-300 cursor-pointer text-black px-4 py-2 rounded-full hover:bg-yellow-400 transition"
          onClick={handleClick} // 👈 close modal & navigate
        >
          رؤية المزيد
        </button>
      </div>
    </div>
  );
}
