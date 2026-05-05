import React from 'react'
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TN,} from 'country-flag-icons/react/3x2'
import { useCart } from '../contexts/CartContext';
import { Trash2 } from 'lucide-react';
import { usePurchase } from '../contexts/PurchaseContext';
import { getPersonalUserPurchaseHistory } from '../services/purchaseService';

export default function CheckOut() {
  const userToken = localStorage.getItem('user_token');
  //console.log('usertoken',userToken)
  const countries = [
    { code: 'Tunisie', name: 'تونس', Flag: TN, phoneCode: '+216' }
  ];

  const navigate = useNavigate();
  // Prefill address from localStorage if available
  const [fullName, setFullName] = useState(localStorage.getItem('checkout_fullName') || '');
  const [email, setEmail] = useState(localStorage.getItem('checkout_email') || '');
  const [phone, setPhone] = useState(localStorage.getItem('checkout_phone') || '');
  const [showPhoneDropdown, setShowPhoneDropdown] = useState(false);
  const [selectedPhoneCountry, setSelectedPhoneCountry] = useState(countries[0]);
  const [selectedCountry, setSelectedCountry] = useState('Tunisie');
  const [showCountryDropdown, setShowCountryDropdown] = useState(false);
  const [street, setStreet] = useState(localStorage.getItem('checkout_street') || '');
  const [city, setCity] = useState(localStorage.getItem('checkout_city') || '');
  const [state, setState] = useState(localStorage.getItem('checkout_state') || '');
  const [zip, setZip] = useState(localStorage.getItem('checkout_zip') || '');

  const handlePhoneCountrySelect = (country) => {
    setSelectedPhoneCountry(country);
    setShowPhoneDropdown(false);
    localStorage.setItem('checkout_phoneCountry', country.code);
  };
  const handleCountrySelect = (country) => {
    setSelectedCountry(country.code);
    setShowCountryDropdown(false);
    localStorage.setItem('checkout_country', country.code);
  };

  const { cart, clearCart, removeFromCart } = useCart();
  const { purchase } = usePurchase();
  // State for stylish one-eye popup
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  // Calculate subtotal for all items in cart
  const calculateSubtotal = () => {
    if (!cart || cart.length === 0) return "0.000";
    return cart.reduce((sum, item) => {
      const price = item.product.discountPrice || item.product.price;
      const numericPrice = typeof price === 'number' ? price : parseFloat(price);
      return sum + (isNaN(numericPrice) || numericPrice <= 0 ? 0 : numericPrice);
    }, 0).toFixed(3);
  };

  const calculateShippingCost = () => {
    // Only apply shipping to books, not packs
    const hasBooks = cart.some(item => item.product.productType !== 'pack');
    return hasBooks ? 7.000 : 0;
  };

  const calculateTotal = () => {
    const subtotal = parseFloat(calculateSubtotal());
    const shipping = calculateShippingCost();
    return (subtotal + shipping).toFixed(3);
  };

  // Handle "اطلب الآن" click
  const handleOrderNow = async () => {
    // Check for already purchased books if user is authenticated
    if (userToken) {
      try {
        const purchaseRes = await getPersonalUserPurchaseHistory();
        const purchasedBookIds = (purchaseRes.data.data || []).map(p => p.bookId || p.book_id || p._id);
        
        // Check if any books in cart are already purchased
        const booksInCart = cart.filter(item => item.product.productType !== 'pack');
        const alreadyPurchasedBooks = booksInCart.filter(item => purchasedBookIds.includes(item.product._id));
        
        if (alreadyPurchasedBooks.length > 0) {
          alert('لديك كتب في السلة تم شراؤها بالفعل. يرجى إزالتها قبل إتمام الطلب.');
          return;
        }
        
        // For packs, we'll need to check if the user already purchased any books within the pack
        // This logic can be enhanced later if needed
      } catch (err) {
        //console.log(err);
        alert('تعذر التحقق من حالة الكتب المشتراة. يرجى المحاولة لاحقًا.');
        return;
      }
    }
    if (!cart || cart.length === 0) {
      alert('لا يمكنك الطلب إذا كانت السلة فارغة');
      return;
    }
  // userToken is already defined at the top of the component
    if (!userToken) {
      // Guest: validate all fields
      if (!fullName || !email || !phone || !street || !city || !state || !zip || !selectedCountry || !selectedPhoneCountry) {
        alert('يرجى ملء جميع الحقول قبل إتمام الطلب');
        return;
      }
      localStorage.setItem('checkout_fullName', fullName);
      localStorage.setItem('checkout_email', email);
      localStorage.setItem('checkout_phone', phone);
    } else {
      // Authenticated: validate only address fields
      if (!street || !city || !state || !zip || !selectedCountry || !selectedPhoneCountry) {
        alert('يرجى ملء جميع الحقول قبل إتمام الطلب');
        return;
      }
    }
    localStorage.setItem('checkout_street', street);
    localStorage.setItem('checkout_city', city);
    localStorage.setItem('checkout_state', state);
    localStorage.setItem('checkout_zip', zip);
    localStorage.setItem('checkout_phoneCountry', selectedPhoneCountry.code);
    localStorage.setItem('checkout_country', selectedCountry);
    // Prepare address data (only required fields)
    const addressData = {
      street,
      city,
      state,
      zipCode: zip,
      country: selectedCountry,
    };
    try {
      // Separate books and packs from cart
      const books = cart.filter(item => item.product.productType !== 'pack');
      const packs = cart.filter(item => item.product.productType === 'pack');
      
      let purchaseData = { address: addressData };
      
      if (packs.length > 0 && books.length > 0) {
        // Mixed cart not currently supported - need to handle separately
        alert('لا يمكن شراء الكتب والحزم معًا في طلب واحد. يرجى شراؤها بشكل منفصل.');
        return;
      } else if (packs.length > 0) {
        // Pack purchase
        if (packs.length > 1) {
          alert('يمكن شراء حزمة واحدة فقط في كل طلب.');
          return;
        }
        purchaseData.packId = packs[0].product._id;
      } else if (books.length > 0) {
        // Book purchase
        purchaseData.bookIds = books.map(item => item.product._id);
      } else {
        alert('لا يوجد منتجات في السلة');
        return;
      }
      
      const response = await purchase(purchaseData);
      //console.log('Purchase data:', purchaseData);
      // If response is ok, remove address and cart from localStorage and clear context cart
      if (response) {
        localStorage.removeItem('checkout_fullName');
        localStorage.removeItem('checkout_email');
        localStorage.removeItem('checkout_phone');
        localStorage.removeItem('checkout_street');
        localStorage.removeItem('checkout_city');
        localStorage.removeItem('checkout_state');
        localStorage.removeItem('checkout_zip');
        localStorage.removeItem('checkout_phoneCountry');
        localStorage.removeItem('checkout_country');
        localStorage.removeItem('guest_cart');
        clearCart();
        //console.log('Order placed successfully');
        setShowSuccessPopup(true); // Show stylish popup
      }
      //navigate('/user/dashboard');
    } catch (err) {
      // Handle error (show error message, etc.)
      alert('فشل الطلب، يرجى المحاولة لاحقًا');
    }
  };

  return (
   <div className="mt-15 min-h-screen bg-white flex flex-col md:flex-row p-4 md:p-6 gap-8 md:gap-12 lg:gap-60">
  {/* Stylish One-Eye Popup */}
  {showSuccessPopup && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
    <div className="bg-gradient-to-br from-blue-900 via-blue-700 to-blue-400 rounded-2xl shadow-2xl p-10 flex flex-col items-center border-4 border-blue-300 relative animate__animated animate__fadeInDown">
      {/* One-eye icon SVG */}
      <svg width="80" height="80" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" className="mb-4">
        <ellipse cx="40" cy="40" rx="32" ry="18" fill="#fff" stroke="#2563eb" strokeWidth="4" />
        <circle cx="40" cy="40" r="10" fill="#2563eb" />
        <circle cx="40" cy="40" r="5" fill="#fff" />
      </svg>
      <h2 className="text-2xl font-extrabold mb-2 text-white drop-shadow-lg">تم الطلب بنجاح!</h2>
      <p className="mb-6 text-center text-blue-100 text-lg">شكراً لطلبك. سنقوم بمعالجة طلبك قريباً.<br/>يمكنك متابعة حالة طلبك من لوحة المستخدم.</p>
      <button
        className="bg-white text-blue-800 px-8 py-3 rounded-full font-bold shadow-lg hover:bg-blue-100 transition text-lg"
        onClick={() => {
          setShowSuccessPopup(false);
          navigate('/user/dashboard');
        }}
      >
        لوحة المستخدم
      </button>
      <span className="absolute top-2 right-4 text-white text-2xl cursor-pointer" onClick={() => setShowSuccessPopup(false)}>&times;</span>
    </div>
  </div>
)}
  <div className="flex-1 bg-white lg:pl-20 rounded-xl p-4 md:p-5 lg:p-6">
    <h2 className="text-xl md:text-2xl lg:text-2xl font-bold mb-4 md:mb-5 lg:mb-6 text-right">
      قم بمراجعة سلة التسوق الخاصة بك
    </h2>

    {/* Cart Items List */}
    {cart && cart.length > 0 ? (
      cart.map((item) => (
        <div key={item.product._id} className="flex items-center justify-between mb-4 pb-4 border-b border-gray-100">
          <div className="flex w-20 md:w-24 lg:w-28 rounded-lg md:rounded-xl h-20 md:h-24 lg:h-28 border border-gray-300 items-center gap-2 md:gap-3 lg:gap-4">
            <img
              src={item.product.cover_image || item.product.image}
              alt={item.product.title || item.product.name}
              className="w-20 md:w-22 lg:w-25 h-20 md:h-22 lg:h-25 object-cover translate-x-1 rounded-lg"
            />
          </div>
          <div className="flex flex-col md:flex-col items-end gap-2 lg:gap-4 ">
            <span className='pl-3'>{item.product.title || item.product.name}</span>
            <span className="text-gray-500 text-sm md:text-base lg:text-base">1x</span>
            <span className="text-gray-800 text-lg md:text-xl lg:text-xl font-bold">
              {typeof item.product.price === 'number' && item.product.price > 0
                ? item.product.price.toFixed(2) + ' TND'
                : (item.product.price === 0 || item.product.price === '0.00' ? 'مجاني' : (isNaN(Number(item.product.price)) ? item.product.price : Number(item.product.price).toFixed(2) + ' TND'))}
            </span>
          </div>
          <button
            className="ml-4 bg-red-500 hover:bg-red-600 text-white p-2 rounded-full"
            onClick={() => removeFromCart(item.product._id)}
            title="إزالة من السلة"
          >
            <Trash2 size={18} />
          </button>
        </div>
      ))
    ) : (
      <p className="text-center text-gray-500">لا توجد عناصر في السلة</p>
    )}

    <div className='pt-6 md:pt-8 lg:pt-5'>

      <div className="flex justify-between font-bold mt-3 md:mt-4 lg:mt-4">
        <span className="text-base md:text-lg lg:text-lg">{calculateSubtotal()} TND</span>
        <span className='font-extralight text-base md:text-lg lg:text-lg text-gray-500'>المجموع الفرعي</span>
      </div>
      <div className="flex justify-between font-bold mt-3 md:mt-4 lg:mt-4">
        <span className="text-base md:text-lg lg:text-lg">{calculateShippingCost().toFixed(3)} TND</span>
        <span className='font-light text-gray-500 text-base md:text-lg lg:text-lg'>شحن</span>
      </div>
      <div className="flex justify-between font-bold mt-3 md:mt-4 lg:mt-4">
        <span className="text-lg md:text-xl lg:text-xl">{calculateTotal()} TND</span>
        <span className='text-lg md:text-xl lg:text-xl'>المجموع</span>
      </div>

      <button
        className="w-full cursor-pointer text-base md:text-lg lg:text-lg font-bold bg-blue-800 text-white py-3 md:py-4 lg:py-5 rounded-lg md:rounded-xl lg:rounded-xl mt-6 md:mt-8 lg:mt-10 hover:bg-blue-700 transition"
        onClick={handleOrderNow}
        disabled={!cart || cart.length === 0}
        style={!cart || cart.length === 0 ? { opacity: 0.5, cursor: 'not-allowed' } : {}}
      >
        اطلب الآن
      </button>

    </div>
  </div>

  <div className="flex-1 bg-white p-4 md:p-5 lg:p-6">
    <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-4 md:mb-5 lg:mb-6 text-right">الدفع</h2>
    <h3 className="text-xl md:text-2xl lg:text-2xl font-bold mb-8 md:mb-12 lg:mb-15 text-right">
      معلومات الشحن
    </h3>

    <form className="space-y-3 md:space-y-4 lg:space-y-4">
      {!userToken && (
        <>
          <div>
            <p className='flex justify-end items-center mb-2 md:mb-3 lg:mb-3 text-base md:text-lg lg:text-lg'>
              <span className='text-red-600 mr-1'>*</span> 
              الاسم الكامل
            </p>
            <input
              type="text"
              placeholder="أدخل الاسم الكامل"
              className="border border-gray-300 w-full md:w-[320px] lg:w-150 h-12 md:h-14 lg:h-15 rounded-lg p-3 text-right"
              required
              value={fullName}
              onChange={e => setFullName(e.target.value)}
            />
          </div>

          <div>
            <p className='flex justify-end items-center mb-2 md:mb-3 lg:mb-3 text-base md:text-lg lg:text-lg'>
              <span className='text-red-600 mr-1'>*</span>  
              البريد الإلكتروني
            </p>
            <input
              type="email"
              placeholder="أدخل البريد الإلكتروني"
              className="border border-gray-300 w-full md:w-[320px] lg:w-150 h-12 md:h-14 lg:h-15 rounded-lg p-3 text-right"
              required
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
          </div>

          <div className="relative w-full">
            <p className='flex justify-end items-center mb-2 text-base md:text-lg lg:text-lg text-gray-700'>
              <span className='text-red-600 mr-1'>*</span>
              رقم الهاتف
            </p>
            
            <div className="flex items-center border border-gray-300 w-full h-12 md:h-13 lg:h-14 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-transparent">
              <div 
                className="flex items-center justify-between px-3 border-l border-gray-300 cursor-pointer bg-gray-50 h-full min-w-[100px] md:min-w-[110px] lg:min-w-[120px]"
                onClick={() => setShowPhoneDropdown(!showPhoneDropdown)}
              >
                <div className="flex items-center">
                  <selectedPhoneCountry.Flag className="w-5 md:w-5 lg:w-6 mr-1 md:mr-2 lg:mr-2 rounded" />
                  <span className="text-gray-700 text-sm md:text-base lg:text-base">{selectedPhoneCountry.phoneCode}</span>
                </div>
                <svg 
                  className={`w-3 md:w-4 lg:w-4 h-3 md:h-4 lg:h-4 text-gray-500 transition-transform ${showPhoneDropdown ? 'rotate-180' : ''}`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
              
              <input
                type="tel"
                placeholder="أدخل رقم الهاتف"
                className="flex-1 p-2 md:p-3 lg:p-3 text-right outline-none placeholder-gray-400 text-sm md:text-base lg:text-base"
                value={phone}
                onChange={e => {
                  setPhone(e.target.value);
                  localStorage.setItem('checkout_phone', e.target.value);
                }}
                required
              />
            </div>

            {showPhoneDropdown && (
              <div className="absolute z-10 mt-1 w-full bg-white shadow-lg rounded-lg max-h-60 overflow-auto border border-gray-200">
                {countries.map((country) => (
                  <div
                    key={country.code}
                    className="flex items-center px-3 md:px-4 lg:px-4 py-1 md:py-2 lg:py-2 hover:bg-gray-100 cursor-pointer"
                    onClick={() => handlePhoneCountrySelect(country)}
                  >
                    <country.Flag className="w-5 md:w-5 lg:w-6 mr-2 md:mr-3 lg:mr-3 rounded" />
                    <div className="flex-1">
                      <span className="block text-gray-800 text-sm md:text-base lg:text-base">{country.name}</span>
                      <span className="block text-xs md:text-sm lg:text-sm text-gray-500">{country.phoneCode}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      <div className="relative">
        <p className='flex justify-end items-center mb-2 text-base md:text-lg lg:text-lg text-gray-700'>
          <span className='text-red-600 mr-1'>*</span>
          البلد
        </p>
        
        <div className="relative">
          <div 
            className="flex items-center flex-row-reverse justify-between border border-gray-300 w-full h-12 md:h-13 lg:h-14 rounded-lg px-3 md:px-4 lg:px-4 cursor-pointer"
            onClick={() => setShowCountryDropdown(!showCountryDropdown)}
          >
            {selectedCountry ? (
              <div className="flex items-center">
                {React.createElement(
                  countries.find(c => c.code === selectedCountry)?.Flag,
                  { className: 'w-5 md:w-5 lg:w-6 mr-2 md:mr-3 lg:mr-3 rounded' }
                )}
                <span className="text-sm md:text-base lg:text-base">{countries.find(c => c.code === selectedCountry)?.name}</span>
              </div>
            ) : (
              <span className="text-gray-400 text-sm md:text-base lg:text-base">اختر البلد</span>
            )}
            <svg 
              className={`w-3 md:w-4 lg:w-4 h-3 md:h-4 lg:h-4 text-gray-500 transition-transform ${showCountryDropdown ? 'rotate-180' : ''}`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
          
          {showCountryDropdown && (
            <div className="absolute z-10 mt-1 w-full bg-white shadow-lg rounded-lg max-h-60 overflow-auto border border-gray-200">
              {countries.map((country) => (
                <div
                  key={country.code}
                  className="flex items-center px-3 md:px-4 lg:px-4 py-1 md:py-2 lg:py-2 hover:bg-gray-100 cursor-pointer"
                  onClick={() => handleCountrySelect(country)}
                >
                  <country.Flag className="w-5 md:w-5 lg:w-6 mr-2 md:mr-3 lg:mr-3 rounded" />
                  <span className="text-gray-800 text-sm md:text-base lg:text-base">{country.name}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 lg:gap-12">
        <div>
          <p className='flex text-sm md:text-base lg:text-lg pb-1 md:pb-2 lg:pb-2 items-end justify-end'>الشارع</p>
          <input
            type="text"
            placeholder="أدخل الشارع"
            className="border border-gray-300 w-full rounded-lg p-2 md:p-3 lg:p-3 text-right"
            value={street}
            onChange={e => {
              setStreet(e.target.value);
              localStorage.setItem('checkout_street', e.target.value);
            }}
          />
        </div>
        <div>
          <p className='flex text-sm md:text-base lg:text-lg pb-1 md:pb-2 lg:pb-2 items-end justify-end'>مدينة</p>
          <input
            type="text"
            placeholder="أدخل المدينة"
            className="border border-gray-300 w-full rounded-lg p-2 md:p-3 lg:p-3 text-right"
            value={city}
            onChange={e => {
              setCity(e.target.value);
              localStorage.setItem('checkout_city', e.target.value);
            }}
          />
        </div>
        <div>
          <p className='flex text-sm md:text-base lg:text-lg pb-1 md:pb-2 lg:pb-2 items-end justify-end'>ولاية</p>
          <input
            type="text"
            placeholder="أدخل الولاية"
            className="border border-gray-300 w-full rounded-lg p-2 md:p-3 lg:p-3 text-right"
            value={state}
            onChange={e => {
              setState(e.target.value);
              localStorage.setItem('checkout_state', e.target.value);
            }}
          />
        </div>
        <div>
          <p className='flex items-end text-sm md:text-base lg:text-lg pb-1 md:pb-2 lg:pb-2 justify-end'>الرمز البريدي</p>
          <input
            type="text"
            placeholder="أدخل الرمز البريدي"
            className="border border-gray-300 w-full rounded-lg p-2 md:p-3 lg:p-3 text-right"
            value={zip}
            onChange={e => {
              setZip(e.target.value);
              localStorage.setItem('checkout_zip', e.target.value);
            }}
          />
        </div>
      </div>

      {/* Terms */}
      <div className="flex items-end justify-end gap-2 pt-3 md:pt-4 lg:pt-5 text-right">
        <input type="checkbox" className="w-4 md:w-4 lg:w-5 h-4 md:h-4 lg:h-5" />
        <label className="text-sm md:text-base lg:text-md">
          لقد قرأت ووافقت على الشروط والأحكام
        </label>
      </div>
    </form>
  </div>
</div>
  );
}
