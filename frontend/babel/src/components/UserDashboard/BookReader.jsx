import React, { useEffect, useState } from 'react';
import BookService from '../../services/bookService';
import { getVideoById, getVideoProgress, setVideoProgress } from '../../services/videoService';
import API_URL from '../../params';

export default function BookReader({ book, onClose }) {
  const [modules, setModules] = useState([]);
  const [selectedModule, setSelectedModule] = useState(null);
  const [videoDetails, setVideoDetails] = useState({});
  const [progress, setProgress] = useState({});
  const [videoDurations, setVideoDurations] = useState({});
  const [loading, setLoading] = useState(true);
  const [openVideo, setOpenVideo] = useState(null); // Track opened video

  useEffect(() => {
    const loadBookData = async () => {
      setLoading(true);
      try {
        const res = await BookService.getBookVideos(book._id || book.id);
        const vids = res.data || res || [];

        // Group by module
        const map = {};
        vids.forEach(v => {
          const mod = v.module || { _id: 'default', title: 'General', description: '' };
          const mid = mod._id || mod.id || 'default';
          if (!map[mid]) {
            map[mid] = {
              id: mid,
              title: mod.title || mod.name || `Module ${mid}`,
              description: mod.description || '',
              videos: []
            };
          }
          map[mid].videos.push(v);
        });
        const modulesArr = Object.values(map);
        setModules(modulesArr);
        if (modulesArr.length > 0) setSelectedModule(modulesArr[0]);

        // Load stored progress
        const allBooksProgress = JSON.parse(localStorage.getItem('bookProgress')) || {};
        const storedProgress = allBooksProgress[book._id || book.id] || {};
        const progMap = {};
        vids.forEach(v => {
          const vidId = v._id || v.id;
          progMap[vidId] = storedProgress[vidId] || getVideoProgress(vidId) || 0;
        });
        setProgress(progMap);

        // Fetch full video details
        const detailsMap = {};
        await Promise.all(
          vids.map(async v => {
            const vidId = v._id || v.id;
            try {
              const details = await getVideoById(vidId);
              detailsMap[vidId] = { ...v, ...(details.data || details) };
            } catch {
              detailsMap[vidId] = v;
            }
          })
        );
        setVideoDetails(detailsMap);

      } catch (err) {
        console.error(err);
        setModules([]);
        setProgress({});
      } finally {
        setLoading(false);
      }
    };

    loadBookData();
  }, [book]);

  // Handle video progress
  const handleTimeUpdate = (e, vidId) => {
    const current = e.target.currentTime || 0;
    const duration = e.target.duration || 0;
    if (!duration) return;
    const percent = Math.round((current / duration) * 100);
    const stored = progress[vidId] || 0;

    if (stored === 100 && percent < 100) return;
    if (percent > stored) {
      const newProgress = { ...progress, [vidId]: percent };
      setProgress(newProgress);

      const allBooksProgress = JSON.parse(localStorage.getItem('bookProgress')) || {};
      allBooksProgress[book._id || book.id] = newProgress;
      localStorage.setItem('bookProgress', JSON.stringify(allBooksProgress));

      try {
        setVideoProgress(vidId, percent);
      } catch {}
    }
  };

  // Capture duration from video metadata
  const handleLoadedMetadata = (e, vidId) => {
    const duration = e.target.duration || 0;
    setVideoDurations(prev => ({ ...prev, [vidId]: duration }));

    const stored = progress[vidId] || 0;
    if (duration && stored > 0 && stored < 100) {
      e.target.currentTime = (stored / 100) * duration;
    }
  };

  const computeModuleProgress = (mod) => {
    const videoProgresses = mod.videos.map(v => progress[v._id || v.id] || 0);
    return videoProgresses.length
      ? Math.round(videoProgresses.reduce((a, b) => a + b, 0) / videoProgresses.length)
      : 0;
  };

  const computeBookProgress = () => {
    const allVideoProgress = modules.flatMap(m =>
      m.videos.map(v => progress[v._id || v.id] || 0)
    );
    return allVideoProgress.length
      ? Math.round(allVideoProgress.reduce((a, b) => a + b, 0) / allVideoProgress.length)
      : 0;
  };

  const toggleVideo = (id) => {
    setOpenVideo(openVideo === id ? null : id);
  };

  return (
    <div className="p-4">
      <div className="flex flex-col md:flex-row justify-between items-center mb-4 space-y-2 md:space-y-0">
        <h2 className="text-lg font-bold">{book.title}</h2>
        <div className="text-sm text-gray-600">التقدم الكلي: {computeBookProgress()}%</div>
        <button onClick={onClose} className="px-3 py-1 bg-gray-200 rounded">رجوع</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Modules list */}
        <div className="md:col-span-1 bg-white rounded p-3 shadow md:h-[70vh] md:overflow-auto">
          <h3 className="font-semibold mb-2">الوحدات</h3>
          {loading ? (
            <div>Loading...</div>
          ) : (
            <ul className="space-y-3">
              {modules.map((m) => {
                const moduleProgress = computeModuleProgress(m);
                const totalDurationSeconds = m.videos.reduce((sum, v) => {
                  return sum + (videoDurations[v._id] || 0);
                }, 0);
                const hours = Math.floor(totalDurationSeconds / 3600);
                const minutes = Math.floor((totalDurationSeconds % 3600) / 60);
                const seconds = Math.floor(totalDurationSeconds % 60);

                const durationText = `${hours ? hours + 'h ' : ''}${minutes}m ${seconds}s`;

                return (
                  <li
                    key={m.id}
                    className="cursor-pointer"
                    onClick={() => setSelectedModule(m)}
                  >
                    <div
                      className={`flex items-center p-3 rounded-lg shadow-sm ${
                        selectedModule?.id === m.id ? 'ring-2 ring-blue-400' : ''
                      }`}
                      style={{
                        background: 'linear-gradient(to right, #46c7d1, #13a7b3)'
                      }}
                    >
                      {/* Progress circle and percentage */}
                      <div className="relative w-12 h-12 flex-shrink-0">
                        <svg className="w-full h-full" viewBox="0 0 100 100">
                          <circle
                            className="text-gray-100 opacity-50"
                            strokeWidth="10"
                            stroke="currentColor"
                            fill="transparent"
                            r="40"
                            cx="50"
                            cy="50"
                          />
                          <circle
                            className="text-white"
                            strokeWidth="10"
                            strokeDasharray={2 * Math.PI * 40}
                            strokeDashoffset={
                              (2 * Math.PI * 40) -
                              (2 * Math.PI * 40 * moduleProgress / 100)
                            }
                            strokeLinecap="round"
                            stroke="currentColor"
                            fill="transparent"
                            r="40"
                            cx="50"
                            cy="50"
                            transform="rotate(-90 50 50)"
                          />
                        </svg>
                        <span className="absolute inset-0 flex items-center justify-center text-xs font-semibold text-white">
                          {moduleProgress}%
                        </span>
                      </div>
                      {/* Module Title */}
                      <div className="flex-1 text-white pr-4">
                        <div className="font-medium text-right" style={{ direction: 'rtl' }}>
                          {m.title}
                        </div>
                        <div className="text-xs mt-1 text-right" style={{ direction: 'rtl' }}>
                          {durationText}
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Videos */}
        <div className="md:col-span-2 bg-white rounded p-3 shadow md:h-[70vh] md:overflow-auto">
          {selectedModule ? (
            <>
              <h4 className="text-blue-800 font-bold mb-2">:موضوع المحور</h4>
              {selectedModule.description && (
                <div className="mb-4 p-3 bg-gray-50 rounded text-gray-700">
                  {selectedModule.description}
                </div>
              )}

              {selectedModule.videos.map((video, idx) => {
                const vidId = video._id || video.id;
                const details = videoDetails[vidId];
                if (!details?.playableLink) return <div key={vidId}>Loading video...</div>;

                const duration = videoDurations[vidId] || 0;
                const minutes = Math.floor(duration / 60);
                const seconds = Math.floor(duration % 60);

                return (
                  <div key={vidId} className="mb-4 border rounded-lg shadow-sm">
                    {/* Video Header */}
                    <button
                      onClick={() => toggleVideo(vidId)}
                      className="w-full flex justify-between items-center px-4 py-3 bg-gray-100 hover:bg-gray-200 rounded-t-lg transition"
                    >
                      <span className="font-semibold">
                        {details.title || details.name || `Video ${idx + 1}`}
                      </span>
                      <span className="text-sm text-gray-500">
                        {minutes}m {seconds}s
                      </span>
                    </button>

                    {/* Dropdown Content */}
                    <div
                      className={`overflow-hidden transition-all duration-500 ${
                        openVideo === vidId ? 'max-h-[2000px] opacity-100' : 'max-h-0 opacity-0'
                      }`}
                    >
                      <div className="p-4">
                        <video
                          key={vidId}
                          controls
                          controlsList="nodownload noremoteplayback"
                          disablePictureInPicture
                          className="w-full max-h-[420px] mb-2"
                          src={details.playableLink}
                          preload="metadata"
                          crossOrigin="anonymous"
                          onContextMenu={(e) => e.preventDefault()}
                          onTimeUpdate={(e) => handleTimeUpdate(e, vidId)}
                          onLoadedMetadata={(e) => handleLoadedMetadata(e, vidId)}
                        />

                        {/* PDF Section */}
                        <div>
                          <h4 className="text-blue-800 font-bold mb-2">اصلاح / وثائق</h4>
                          {Array.isArray(details.pdfs) && details.pdfs.length > 0 ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                              {details.pdfs.map((pdf, i) => (
                                <a
                                  key={i}
                                  href={`https://drive.google.com/file/d/${pdf.id}/preview#toolbar=0`}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="p-3 bg-gray-100 rounded-lg shadow hover:bg-gray-200 transition flex items-center justify-center text-blue-600 font-medium text-center break-words"
                                >
                                  {pdf.name || `PDF ${i + 1}`}
                                </a>
                              ))}
                            </div>
                          ) : (
                            <div className="text-sm text-gray-500">لا توجد وثائق للفيديو</div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </>
          ) : (
            <div className="text-center text-gray-500">اختر وحدة من القائمة</div>
          )}
        </div>
      </div>
    </div>
  );
}
