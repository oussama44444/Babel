import React, { useEffect, useState } from 'react';
import { fetchVideosFromDrive, getVideoProgress, setVideoProgress, getVideoById } from '../services/videoService';
import API_URL from '../params';

const VideoGallery = () => {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadVideos() {
      setLoading(true);
      const vids = await fetchVideosFromDrive();
      setVideos(vids);
      setLoading(false);
    }
    loadVideos();
  }, []);

  const handleProgress = (videoId, currentTime, duration) => {
    const progress = Math.round((currentTime / duration) * 100);
    setVideoProgress(videoId, progress);
  };

  const [activeVideo, setActiveVideo] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [videoDetails, setVideoDetails] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  const openVideoModal = async (video) => {
    setActiveVideo(video);
    setModalOpen(true);
    setLoadingDetails(true);
    try {
      // Try to fetch enriched video info (pdfs, streaming URL)
      const details = await getVideoById(video._id || video.id);
      setVideoDetails(details);
    } catch (err) {
      // If fetching details fails (e.g., unauthenticated), fall back to basic video object
      setVideoDetails(video);
    } finally {
      setLoadingDetails(false);
    }
  };

  const closeModal = () => {
    setModalOpen(false);
    setActiveVideo(null);
    setVideoDetails(null);
  };

  const downloadPdf = (pdfId) => {
  // Assume pdfId is a Google Drive file id; use backend proxy to download
  const downloadUrl = `${API_URL}/api/videoProxy/stream/${pdfId}?download=true`;
    // create hidden link and click it to start download
    const a = document.createElement('a');
    a.href = downloadUrl;
    a.download = '';
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  return (
    <div>
      <h2>Video Gallery</h2>
      {loading ? <p>Loading videos...</p> : (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem' }}>
          {videos.map(video => (
            <div key={video._id || video.id} style={{ width: '400px', cursor: 'pointer' }}>
              <h4 onClick={() => openVideoModal(video)}>{video.title || video.name}</h4>
              <div onClick={() => openVideoModal(video)}>
                <img src={video.thumbnailLink || video.thumbnail} alt={video.title || video.name} style={{ width: '100%', height: 220, objectFit: 'cover', borderRadius: 6 }} />
              </div>
              <div style={{ marginTop: '8px' }}>
                <progress value={getVideoProgress(video._id || video.id)} max="100" style={{ width: '100%' }} />
                <span>{getVideoProgress(video._id || video.id)}% watched</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {modalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 60 }}>
          <div style={{ width: '80%', maxWidth: 1000, background: '#fff', padding: 20, borderRadius: 8, maxHeight: '90%', overflow: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3>{activeVideo?.title || activeVideo?.name}</h3>
              <button onClick={closeModal} style={{ background: 'transparent', border: 'none', fontSize: 20 }}>✕</button>
            </div>

            {loadingDetails ? <p>Loading...</p> : (
              <div>
                <div style={{ marginTop: 12 }}>
                  <video
                    controls
                    controlsList="nodownload nofullscreen noremoteplayback"
                    style={{ width: '100%', maxHeight: 540 }}
                    onTimeUpdate={e => handleProgress(activeVideo._id || activeVideo.id, e.target.currentTime, e.target.duration)}
                    src={ (videoDetails && (videoDetails.streamingUrl || videoDetails.playableLink)) || activeVideo.playableLink || activeVideo.streamingUrl }
                    poster={activeVideo.thumbnailLink || activeVideo.thumbnail}
                  />
                </div>

                <div style={{ marginTop: 12 }}>
                  <h4>Documents</h4>
                  {videoDetails && Array.isArray(videoDetails.pdf_files) && videoDetails.pdf_files.length > 0 ? (
                    <ul>
                      {videoDetails.pdf_files.map((pdfId, idx) => (
                        <li key={idx} style={{ marginBottom: 8 }}>
                          <button onClick={() => downloadPdf(pdfId)} style={{ color: '#0A4DA2', textDecoration: 'underline', background: 'transparent', border: 'none', cursor: 'pointer' }}>
                            Download PDF {idx + 1}
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p style={{ fontStyle: 'italic', color: '#666' }}>No documents available for this video.</p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default VideoGallery;
