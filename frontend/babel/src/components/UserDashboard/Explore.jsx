import React, { useEffect, useState } from 'react';
import BookCard from '../BookCard';
import AddToCartModal from '../AddToCartModal';
import { useBook } from '../../contexts/BookContext';
import { useVideo } from '../../contexts/VideoContext';
import { getVideoById, getPublicVideoById,} from '../../services/videoService';
import API_URL from '../../params';

export default function Explore() {
  const {
    freeBooks = [],
    fetchFreeBooks,
    freeBooksPagination = {}
  } = useBook();
  const {
    freeVideos = [],
    fetchFreeVideos,
    freeVideosPagination = {}
  } = useVideo();

  const [bookPage, setBookPage] = useState(1);
  const [videoPage, setVideoPage] = useState(1);
  const limit = 10;

  // Video modal/player state
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [activeVideo, setActiveVideo] = useState(null);
  const [videoDetails, setVideoDetails] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  const openVideoModal = async (video) => {
    setActiveVideo(video);
    setVideoModalOpen(true);
    setLoadingDetails(true);
    try {
      const token = localStorage.getItem('user_token');
      const details = token ? await getVideoById(video._id || video.id) : await getPublicVideoById(video._id || video.id);
      setVideoDetails(details);
    } catch (err) {
      // fallback to basic video object when details aren't accessible
      setVideoDetails(video);
    } finally {
      setLoadingDetails(false);
    }
  };

  const closeVideoModal = () => {
    setVideoModalOpen(false);
    setActiveVideo(null);
    setVideoDetails(null);
  };

  // PDFs open directly in a new tab via streaming URL

  // Add to cart modal logic
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const openModal = (product) => {
    setSelectedProduct(product);
    setModalOpen(true);
  };
  const closeModal = () => {
    setModalOpen(false);
    setSelectedProduct(null);
  };

  useEffect(() => {
    fetchFreeBooks && fetchFreeBooks(bookPage, limit);
  }, [bookPage]);

  useEffect(() => {
    fetchFreeVideos && fetchFreeVideos(videoPage, limit);
  }, [videoPage]);

  return (
    <div className="p-4 md:p-8 min-h-screen">
      {/* Books Section */}
      <h2 className="text-right text-2xl md:text-3xl mr-2 pb-4 md:pb-8 text-blue-800 font-black">عروضنا</h2>

      <div className="w-full overflow-x-auto pb-8">
        <div className="flex flex-row gap-4 pb-6 min-w-max">
          {freeBooks.map((item) => (
            <div key={item._id} className="w-40 sm:w-48 md:w-56 flex-shrink-0">
              <BookCard product={{ ...item, price: 'مجاني' }} onOpenModal={openModal} />
            </div>
          ))}
        </div>
        {/* Pagination Controls for Books */}
        {freeBooksPagination.pages > 1 && (
          <div className="flex justify-center items-center gap-2 mt-10">
            <button
              disabled={bookPage === 1}
              onClick={() => setBookPage(bookPage - 1)}
              className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50"
            >السابق</button>
            <span>صفحة {bookPage} من {freeBooksPagination.pages}</span>
            <button
              disabled={bookPage === freeBooksPagination.pages}
              onClick={() => setBookPage(bookPage + 1)}
              className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50"
            >التالي</button>
          </div>
        )}
      </div>

      {/* Videos Section */}
      <h2 className="text-right text-2xl md:text-3xl mr-2 pb-4 pt-8 md:pt-12 text-blue-800 font-black">محتوى هذا الشهر</h2>

      <div className="w-full overflow-x-auto pb-4">
        <div className="flex flex-row gap-4 pb-6 min-w-max">
          {freeVideos.map((item) => (
            <div
              key={item._id}
              className="w-52 sm:w-60 md:w-70 flex-shrink-0"
            >
              <div
                className="rounded-2xl overflow-hidden bg-white shadow-md h-52 sm:h-60 md:h-70 cursor-pointer"
                onClick={() => openVideoModal(item)}
              >
                {/* Updated Video Tag */}
                <video
                  className="w-full h-full object-cover"
                  src={item.playableLink}
                  poster={item.thumbnail}
                  muted
                  playsInline
                  preload="metadata"
                />
              </div>
              <div className="mt-2 md:mt-3 text-right">
                <h3 className="text-sm sm:text-base md:text-lg font-semibold text-gray-800">
                  {item.title}
                </h3>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Video Modal */}
      {videoModalOpen && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="w-11/12 max-w-4xl bg-white rounded-lg p-4 overflow-auto" style={{ maxHeight: '90%' }}>
            <div className="flex justify-between items-center">
              <h3 className="font-bold">{activeVideo?.title}</h3>
              <button onClick={closeVideoModal} className="text-xl font-bold">✕</button>
            </div>
            {loadingDetails ? <p className="mt-4">Loading...</p> : (
              <div className="mt-4">
                <video
                  controls
                  controlsList="nodownload noremoteplayback"
                  className="w-full max-h-[540px]"
                  src={(videoDetails && ( videoDetails.playableLink)) || activeVideo.playableLink}
                  poster={activeVideo.thumbnail}
                />
                <div className="mt-4 text-right">
                  <h4 className="font-semibold">الوثائق</h4>
                  {videoDetails && Array.isArray(videoDetails.pdf_files) && videoDetails.pdf_files.length > 0 ? (
                    <ul className="mt-2">
                      {videoDetails.pdf_files.map((pdfId, idx) => (
                        <li key={idx} className="mb-2">
                          <a href={`https://drive.google.com/file/d/${pdfId}/preview#toolbar=0`} target="_blank" rel="noreferrer" className="text-blue-600 underline">تحميل PDF {idx + 1}</a>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="italic text-gray-500">لا توجد وثائق لهذه الفيديو.</p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
      {/* Add to Cart Modal */}
      <AddToCartModal
        isOpen={modalOpen}
        onClose={closeModal}
        selectedProduct={selectedProduct}
      />
    </div>
  );
}