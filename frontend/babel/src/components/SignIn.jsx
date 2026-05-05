import React, { useState, useContext } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { UserContext } from '../contexts/UserContext';
import { loginUser } from '../services/userService';
import logoImage from '../assets/527777837_24541226105495790_7478196119908693796_n 1.png';
import rightColumnImage from '../assets/background.png';

const SignIn = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [success, setSuccess] = useState('');
  const { signIn, error } = useContext(UserContext);
  const location = useLocation();
  const navigate = useNavigate();

  React.useEffect(() => {
    const successMsg = location.state?.success || localStorage.getItem('signupSuccess');
    if (successMsg) {
      setSuccess(successMsg);
      localStorage.removeItem('signupSuccess');
    }
  }, [location.state]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await signIn(email, password);
    if (result.ok) {
      //console.log(result.email,result.name);
      localStorage.setItem('user_email', result.email);
      localStorage.setItem('user_name', result.name);
      const userToken = localStorage.getItem('user_token');
      const guestCart = JSON.parse(localStorage.getItem('guest_cart') || '[]');
      if (userToken) {
        if (!guestCart || guestCart.length === 0) {
          navigate('/user/dashboard');
        } else {
          navigate('/checkout');
        }
      }
    }
  };

  return (
    <div className="h-screen bg-white flex overflow-hidden">
      <div className="flex-1 flex items-center justify-end px-4 py-0 sm:px-6 lg:px-8 xl:px-12">
        <div className="w-full max-w-2xl lg:w-[700px] flex flex-col items-end p-8 bg-white">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center mb-4">
              <img
                src={logoImage}
                alt="Babel Academy Logo"
                className="h-16 w-auto"
              />
            </div>
          </div>

          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold text-gray-800 mb-2" dir="rtl">تسجيل الدخول</h1>
            <p className="text-gray-600 text-sm" dir="rtl">مرحباً بك! تسجيل الدخول إلى حسابك</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {success && <div className="text-green-500 text-center mb-4">{success}</div>}
            {error && <div className="text-red-500 text-center mb-4">{error}</div>}
            <div>
              <label htmlFor="email" className="block text-right text-gray-700 text-lg font-bold mb-4" dir="rtl">
                البريد الإلكتروني
              </label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-8 sm:px-[48px] md:px-[64px] lg:px-[100px] xl:px-[200px] py-5 text-lg border border-gray-300 rounded-xl focus:ring-4 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-right"
                required
                dir="rtl"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-right text-gray-700 text-lg font-bold mb-4" dir="rtl">
                كلمة المرور
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-8 sm:px-[48px] md:px-[64px] lg:px-[100px] xl:px-[200px] py-5 pr-16 text-lg border border-gray-300 rounded-xl focus:ring-4 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-right"
                  required
                  dir="rtl"
                />
                <button
                  type="button"
                  className="absolute left-5 top-1/2 transform -translate-y-1/2 text-2xl text-gray-500 hover:text-gray-700 focus:outline-none"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? '🙈' : '👁'}
                </button>
              </div>
            </div>

            <div className="text-right" dir="rtl">
              <div className="text-gray-600 text-base mb-2">نسيت كلمة المرور؟</div>
              <a href="/signup" className="text-blue-600 text-base hover:underline">
                ليس لديك حساب؟ قم بالتسجيل
              </a>
            </div>

            <button
              type="submit"
              className="w-full bg-blue-600 text-white py-5 px-8 sm:px-[48px] md:px-[64px] lg:px-[100px] xl:px-[200px] text-xl rounded-xl font-bold hover:bg-blue-700 focus:ring-4 focus:ring-blue-500 focus:ring-offset-2 transition-all"
              dir="rtl"
            >
              تسجيل الدخول
            </button>
          </form>
        </div>
      </div>

      <div className="hidden lg:block relative w-0 flex-1 h-screen">
        <img
          className="absolute inset-0 h-full w-full object-cover"
          src={rightColumnImage}
          alt="Babel Academy"
        />
      </div>
    </div>
  );
};

export default SignIn;
