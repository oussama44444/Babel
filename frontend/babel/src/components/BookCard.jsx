export default function BookCard({ product, onOpenModal, locked = false }) {
  ////console.log('BookCard product:', product);
  const isArabicText = (text) => {
    const arabicRegex = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
    return arabicRegex.test(text);
  };

  const getTitleAlignment = (title) => {
    return isArabicText(title) ? 'text-right' : 'text-left';
  };

  return (
      <div className="lg:pr-15 md:mb-20 lg:mb-16">
      <div
        key={product._id}
        className="bg-yellow-300 group w-full sm:w-60 md:w-65 lg:w-70 h-44 sm:h-70 md:h-75 lg:h-80 my-4 lg:mt-5 lg:mb-10 rounded-2xl p-2 sm:p-3 lg:p-4 flex flex-col items-center relative z-10"
    >
      <div className="relative w-full">
          <div className="absolute h-full lg:h-70 inset-0 bg-black opacity-0 group-hover:opacity-40 transition-opacity duration-300 rounded-xl z-10"></div>
          <img
            src={product.cover_image}
            alt={product.title}
            className="w-full object-cover h-28 sm:h-50 md:h-60 lg:h-70 group-hover:scale-103 duration-700 rounded-xl mb-2 sm:mb-3 lg:mb-4"
          />
      </div>
      
      <button
        className="w-full py-2 sm:py-3 lg:py-4 cursor-pointer bg-blue-800 text-white rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity flex items-center -translate-y-10 sm:-translate-y-12 lg:-translate-y-15 justify-center min-h-[30px] sm:min-h-[35px] lg:min-h-[40px] lg:w-55 relative z-20 text-sm sm:text-base"
        onClick={() => !locked && onOpenModal(product)}
        disabled={locked}
      >
        {locked ? 'مقفل' : 'أضف الى السلة'}
      </button>
      
      <div className="w-full relative z-20 mb-4 pb-2">
          <p className={`text-xs sm:text-base lg:text-lg font-bold ${getTitleAlignment(product.title)} mb-2 sm:mb-3 lg:mb-3 truncate sm:whitespace-normal sm:overflow-visible sm:text-clip sm:truncate-0 overflow-ellipsis whitespace-nowrap`}>{product.title}</p>
          <p className="text-sm sm:text-base lg:text-xl font-extrabold text-green-700 mt-2 sm:mt-3 lg:mt-3 relative z-30 bg-white/90 rounded px-2 inline-block">
            {product.price ? `${product.price} د.ت` : "السعر غير متوفر"}
          </p>
      {locked && (
        <div className="absolute inset-0 bg-black/40 rounded-xl flex items-center justify-center z-30">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 11c1.657 0 3 1.343 3 3v1H9v-1c0-1.657 1.343-3 3-3z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 11V9a5 5 0 0110 0v2" />
          </svg>
        </div>
      )}
      </div>
    </div>
    </div>
  );
}
