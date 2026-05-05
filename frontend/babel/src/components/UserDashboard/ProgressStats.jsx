// components/ProgressStats.jsx
import React, { useEffect, useState } from "react";

export default function ProgressStats({ userPurchases }) {
  const [booksProgressPercent, setBooksProgressPercent] = useState(0);
  const [videosProgressPercent, setVideosProgressPercent] = useState(0);
  const [overallProgressPercent, setOverallProgressPercent] = useState(0);

  useEffect(() => {
    const allBookProgress = JSON.parse(localStorage.getItem("bookProgress")) || {};
    //console.log("All book progress from localStorage:", allBookProgress);

    let completedBooks = 0;
    let totalVideoProgress = 0;
    let totalVideos = 0;

    userPurchases.forEach((book) => {
      //console.log("\nProcessing book:", book._id);

      // Try to get video IDs from book.videos array, otherwise fallback to localStorage keys
      const videoIds =
        Array.isArray(book.videos) && book.videos.length > 0
          ? book.videos.map((v) => v._id)
          : Object.keys(allBookProgress[book._id] || []);

      //console.log("All video IDs for this book:", videoIds);

      const bookProg = allBookProgress[book._id] || {};
      //console.log("Book progress from localStorage:", bookProg);

      // Check if the book is fully completed
      const isBookCompleted =
        videoIds.length > 0 &&
        videoIds.every((vidId) => parseInt(bookProg[vidId], 10) === 100);
      //console.log("Is book completed?", isBookCompleted);
      if (isBookCompleted) completedBooks += 1;

      // Sum video progresses (0 if not started)
      videoIds.forEach((vidId) => {
        const progress = parseInt(bookProg[vidId], 10) || 0;
        //console.log(`Video ${vidId} progress:`, progress);
        totalVideoProgress += progress;
        totalVideos += 1;
      });
    });

    //console.log("\nTotal completed books:", completedBooks);
    //console.log("Total video progress sum:", totalVideoProgress);
    //console.log("Total number of videos:", totalVideos);

    const booksPercent = userPurchases.length
      ? Math.round((completedBooks / userPurchases.length) * 100)
      : 0;
    const videosPercent = totalVideos
      ? Math.round(totalVideoProgress / totalVideos)
      : 0;
    const overallPercent = Math.round((booksPercent + videosPercent) / 2);

    //console.log("Books percent:", booksPercent);
    //console.log("Videos percent:", videosPercent);
    //console.log("Overall percent:", overallPercent);

    setBooksProgressPercent(booksPercent);
    setVideosProgressPercent(videosPercent);
    setOverallProgressPercent(overallPercent);
  }, [userPurchases]);

  const mobileRadius = 45; // Smaller radius for mobile
  const desktopRadius = 80; // Larger radius for desktop
  const circumference = 2 * Math.PI * mobileRadius; // Calculate circumference for mobile

  return (
    <div className="bg-white rounded-xl p-4 shadow flex flex-col items-center">
      <div className="relative w-24 h-24 md:w-50 md:h-50">
        <svg className="w-full h-full" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r="45"
            stroke="#E5E7EB"
            strokeWidth="5"
            fill="none"
          />
          <circle
            cx="50"
            cy="50"
            r="45"
            stroke="#FACC15"
            strokeWidth="5"
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={circumference - (overallProgressPercent / 100) * circumference}
            strokeLinecap="round"
            transform="rotate(-90 50 50)"
          />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center font-bold text-lg md:text-4xl">
          {overallProgressPercent}%
        </span>
      </div>
      <p className="mt-2 font-semibold">إنجازاتي المتواصلة</p>
      <p className="text-xs text-center text-gray-500">
        نسبة تقدمي في جميع الفيديوهات والكتب
      </p>
      <div className="w-full mt-3">
        <div className="flex justify-between text-sm">
          <span>الكتب</span>
          <span>{booksProgressPercent}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-yellow-400 h-2 rounded-full transition-all duration-500"
            style={{ width: `${booksProgressPercent}%` }}
          ></div>
        </div>
        <div className="flex justify-between text-sm mt-2">
          <span>الفيديوهات</span>
          <span>{videosProgressPercent}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-yellow-400 h-2 rounded-full transition-all duration-500"
            style={{ width: `${videosProgressPercent}%` }}
          ></div>
        </div>
      </div>
    </div>
  );
}