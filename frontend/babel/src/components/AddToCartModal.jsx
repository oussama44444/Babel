import { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from '../contexts/CartContext';
import cart from '../assets/add-to-cart.png'
export default function AddToCartModal({ isOpen, onClose, selectedProduct }) {
  const { addToCart } = useCart();
  const navigate = useNavigate();
  const [showConfirmation, setShowConfirmation] = useState(false);

  // Determine if the selected product is a pack or a book
  const isPack = selectedProduct && selectedProduct.books && Array.isArray(selectedProduct.books);
  const productType = isPack ? 'pack' : 'book';

  const handleAddToCart = () => {
    // Add product type information for cart handling
    const productWithType = {
      ...selectedProduct,
      productType
    };
    addToCart(productWithType);
    setShowConfirmation(true);
    setTimeout(() => {
      setShowConfirmation(false);
      onClose();
    }, 1500);
  };

  const handleCheckout = () => {
    const productWithType = {
      ...selectedProduct,
      productType
    };
    addToCart(productWithType);
    navigate('/checkout');
    onClose();
  };

  if (!isOpen) return null;

  // Get display values based on product type
  const displayTitle = isPack ? selectedProduct?.name : selectedProduct?.title;
  const displayDescription = selectedProduct?.description || "لا يوجد وصف";
  const displayPrice = selectedProduct?.discountPrice || selectedProduct?.price;
  const originalPrice = selectedProduct?.price;
  const hasDiscount = selectedProduct?.discountPrice && selectedProduct?.discountPrice < selectedProduct?.price;

  return (
    <div
      className="fixed inset-0 backdrop-blur-sm flex justify-center items-center z-50"
      onClick={onClose}
    >
      <div
        className="bg-white border border-black rounded-xl w-full max-w-lg p-4 sm:p-6 relative flex flex-col overflow-y-auto max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button top right, always visible */}
        <button
          onClick={onClose}
          className="absolute top-2 right-2 text-gray-700 hover:text-gray-900 text-2xl font-bold z-50"
          aria-label="Close modal"
        >
          ×
        </button>

        {/* Header */}
        <h2 className="text-right font-bold text-lg mb-4 border-b pb-2">
          {isPack ? 'حزمة الكتب' : 'سلة التسوق الخاصة بك'}
        </h2>

        {/* Confirmation Pop-up */}
        {showConfirmation && (
          <div className="fixed inset-0 flex items-center justify-center z-60">
            <div className="bg-green-500 text-white px-6 py-4 rounded-xl shadow-lg text-lg font-bold">
              تم إضافة المنتج إلى السلة بنجاح!
            </div>
          </div>
        )}

        {/* Main content */}
        <div
          className="flex flex-col sm:flex-row gap-4 sm:gap-6"
          style={{ direction: "ltr" }} // force LTR so image is left, info is right
        >
          {/* Image on the left */}
          <div className="w-full sm:w-48 flex-shrink-0 rounded-lg overflow-hidden bg-gray-100 shadow mb-4 sm:mb-0">
            <img
              src={selectedProduct?.cover_image || (isPack && selectedProduct?.books?.[0]?.cover_image)}
              alt={displayTitle}
              className="w-full sm:w-70 h-48 sm:h-60 object-cover"
            />
            {isPack && (
              <div className="absolute top-2 left-2 bg-blue-600 text-white px-2 py-1 rounded text-xs">
                Pack
              </div>
            )}
          </div>

          {/* Info and counter on the right */}
          <div className="flex flex-col flex-1 text-right text-gray-800 space-y-2">
            <div>
              <p><strong>الاسم:</strong> {displayTitle}</p>
              <p><strong>النوع:</strong> {isPack ? 'حزمة كتب' : 'كتاب منفرد'}</p>
              {isPack && (
                <p><strong>عدد الكتب:</strong> {selectedProduct?.total_books || selectedProduct?.books?.length || 0}</p>
              )}
              <p><strong>السعر:</strong> 
                {hasDiscount ? (
                  <span>
                    <span className="text-red-600 font-bold">{displayPrice} د.ت</span>
                    <span className="line-through text-gray-500 ml-2">{originalPrice} د.ت</span>
                  </span>
                ) : (
                  <span>{displayPrice} د.ت</span>
                )}
              </p>
              {isPack && selectedProduct?.savings > 0 && (
                <p><strong>توفير:</strong> <span className="text-green-600">{selectedProduct.savings.toFixed(2)} د.ت</span></p>
              )}
              <p><strong>الوصف:</strong> {displayDescription}</p>
              
              {/* Books in pack */}
              {isPack && selectedProduct?.books && (
                <div className="mt-3">
                  <p><strong>الكتب المشمولة:</strong></p>
                  <div className="bg-gray-50 p-2 rounded max-h-32 overflow-y-auto">
                    {selectedProduct.books.map((book, index) => (
                      <div key={book._id || index} className="text-sm py-1 border-b last:border-b-0">
                        • {book.title} - {book.author}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Add to cart button aligned to the right */}
            <div className="mt-4 w-full flex justify-end">
              <div className="lg:w-50 rounded-xl bg-green-600 hover:bg-green-700 flex flex-row items-center">
                <button
                  onClick={handleAddToCart}
                  className="text-white font-bold py-2 px-4 rounded sm:w-auto"
                  disabled={showConfirmation}
                >
                  أضف إلى السلة
                </button>
                <img src={cart} alt="Cart Icon" className="inline-block w-6 h-6 mt-2 ml-2" />
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-between items-center mt-6">
          <p className="font-bold text-lg text-right">
            السعر : 
            <span className="mr-2">
              {hasDiscount ? (
                <>
                  <span className="text-red-600">{displayPrice} د.ت</span>
                  <span className="line-through text-gray-500 ml-2 text-sm">{originalPrice} د.ت</span>
                </>
              ) : (
                <span>{displayPrice ? `${displayPrice} د.ت` : "السعر غير متوفر"}</span>
              )}
            </span>
          </p>
        </div>

        {/* Order button */}
        <button
          onClick={handleCheckout}
          className="mt-6 bg-blue-900 hover:cursor-pointer text-white rounded-xl py-4 text-center w-full flex items-center justify-center gap-2 font-semibold hover:bg-blue-800 transition"
        >
          اطلب الان
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13l-1.35 2.7a1 1 0 00.9 1.5h12"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}
