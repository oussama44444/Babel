import React, { useState, useEffect } from 'react';
import { useCart } from '../contexts/CartContext';
import { ShoppingCart, Trash2, Minus, Plus, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function AddToCartBubble() {
  const navigate = useNavigate();

  const { cart, removeFromCart, clearCart } = useCart();

  const [isModalOpen, setIsModalOpen] = useState(false);

  // Sync cart to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);

  // Remove quantity management, only allow one of each book

  const toggleModal = () => setIsModalOpen(!isModalOpen);

  const totalPrice = cart.reduce(
    (total, item) => total + (item.product.price || 0),
    0
  );

  return (
    <>
      {/* Floating Cart Button */}
      <div
        className="fixed bottom-6 right-6 bg-blue-800 hover:bg-blue-600 text-white p-4 rounded-full shadow-lg cursor-pointer transition-transform transform hover:scale-110 z-50"
        onClick={toggleModal}
      >
        <ShoppingCart size={24} />
        {/* Cart Item Count Badge */}
        {cart.length > 0 && (
          <span className="absolute -top-2 -right-2 bg-blue-200 text-black text-xs font-bold px-2 py-0.5 rounded-full shadow-lg">
            {cart.reduce((sum, item) => sum + item.quantity, 0)}
          </span>
        )}
      </div>
      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">
          <div className="relative bg-white rounded-lg shadow-lg w-[500px] h-[500px] flex flex-col">
            <div className="pb-15 ">
              {/* X Close Button */}
              <button
                className="absolute top-4 left-4 text-gray-500 hover:text-gray-700"
                onClick={toggleModal}
              >
                <X size={20} />
              </button>
              {/* Title */}
              <h2 className="absolute right-4 text-xl font-bold p-6 pb-2">سلة التسوق الخاصة بك</h2>
            </div>
            {/* Products List (Scrollable) */}
            <div className="flex-1 overflow-y-auto px-6">
              {cart.length > 0 ? (
                <ul className="divide-y divide-gray-200">
                  {cart.map((item) => (
                    <li key={item.product._id} className="py-3 flex items-center gap-3">
                      <img
                        src={item.product.cover_image || item.product.image}
                        alt={item.product.title || item.product.name}
                        className="w-12 h-12 object-cover rounded"
                      />
                      <div className="flex-1">
                        <p className="font-medium">{item.product.title || item.product.name}</p>
                        <p className="text-sm text-gray-500">
                          د.ت {item.product.price ? item.product.price.toFixed(2) : '0.00'}
                        </p>
                      </div>
                      {/* Remove item */}
                      <button
                        className="p-2 bg-red-500 hover:bg-red-600 rounded-full text-white"
                        onClick={() => removeFromCart(item.product._id)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-center text-gray-500">لا توجد عناصر في السلة</p>
              )}
            </div>
            {/* Fixed Bottom Bar */}
            <div className="p-4 border-t border-gray-200 flex justify-between items-center sticky bottom-0 bg-white">
              <button
                onClick={() => navigate('/checkout')}
                className="bg-blue-800 hover:bg-blue-700 text-white w-50 px-4 py-2 rounded-lg"
              >
                اطلب الان
              </button>
              <span className="font-bold text-lg">
                المجموع الفرعي : {totalPrice.toFixed(2)} د.ت
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}