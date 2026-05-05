import React from 'react';

const PackCard = ({ pack, onOpenModal }) => {
  const discountPercentage = pack.savings && pack.original_total_price > 0 
    ? Math.round((pack.savings / pack.original_total_price) * 100) 
    : 0;

  return (
    <div className="mr-4 bg-white rounded-lg shadow-md overflow-hidden border hover:shadow-lg transition-shadow duration-200 max-w-sm mx-auto mb-2">
      {/* Pack Image */}
      <div className="relative">
        <img
          src={pack.cover_image || pack.books?.[0]?.cover_image || '/default-pack-image.jpg'}
          alt={pack.name}
          className="w-full h-32 sm:h-40 object-cover"
        />
        {discountPercentage > 0 && (
          <div className="absolute top-2 right-2 bg-red-500 text-white px-2 py-1 rounded-full text-xs font-bold">
            -{discountPercentage}%
          </div>
        )}
      </div>

      {/* Pack Info */}
      <div className="p-3 sm:p-4">
        <h3 className="text-base sm:text-lg font-semibold text-gray-800 mb-2 line-clamp-1">
          {pack.name}
        </h3>
        
        <p className="text-gray-600 text-xs sm:text-sm mb-2 line-clamp-2">
          {pack.description}
        </p>

        {/* Books Count */}
        <div className="flex items-center text-xs sm:text-sm text-gray-500 mb-2">
          <svg className="w-3 h-3 sm:w-4 sm:h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M4 4a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2H4zm0 2h12v8H4V6z" clipRule="evenodd" />
          </svg>
          {pack.total_books || pack.books?.length || 0} كتاب
        </div>

        {/* Price Section */}
        <div className="mb-3">
          <div className="flex items-center justify-between">
            <div>
              {pack.discountPrice && pack.discountPrice < pack.price ? (
                <div>
                  <span className="text-base sm:text-lg font-bold text-red-600">
                    {pack.discountPrice.toFixed(2)} د.ت
                  </span>
                  <div className="text-xs text-gray-500 line-through">
                    {pack.price.toFixed(2)} د.ت
                  </div>
                </div>
              ) : (
                <span className="text-base sm:text-lg font-bold text-gray-800">
                  {pack.price.toFixed(2)} د.ت
                </span>
              )}
            </div>
          </div>
          
          {pack.savings > 0 && (
            <div className="text-xs text-green-600 font-medium mt-1">
              توفير {pack.savings.toFixed(2)} د.ت
            </div>
          )}
        </div>

        {/* Books Preview - Compact */}
        {pack.books && pack.books.length > 0 && (
          <div className="mb-3">
            <div className="text-xs font-medium text-gray-700 mb-1">الكتب المشمولة:</div>
            <div className="flex flex-wrap gap-1">
              {pack.books.slice(0, 2).map((book, index) => (
                <span 
                  key={book._id || index}
                  className="text-xs bg-blue-100 text-blue-800 px-1 py-0.5 rounded truncate max-w-[80px]"
                  title={book.title}
                >
                  {book.title}
                </span>
              ))}
              {pack.books.length > 2 && (
                <span className="text-xs bg-gray-100 text-gray-600 px-1 py-0.5 rounded">
                  +{pack.books.length - 2}
                </span>
              )}
            </div>
          </div>
        )}

        {/* Action Button */}
        <button
          onClick={() => onOpenModal(pack)}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-3 rounded-lg transition-colors duration-200 text-sm"
        >
          أضف للسلة
        </button>
      </div>
    </div>
  );
};

export default PackCard;
