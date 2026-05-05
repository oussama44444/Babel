
import { Link } from 'react-router-dom';

const LandingPage = () => {
  return (
    <div className="h-screen bg-gray-50 flex flex-col items-center justify-center p-4 overflow-hidden">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-800 mb-8">مرحباً بك في أكاديمية بابل</h1>
        <p className="text-lg text-gray-600 mb-8" dir="rtl">منصة التعلم الرقمية الرائدة</p>
        
        <div className="space-x-4 space-x-reverse">
          <Link 
            to="/signin" 
            className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-all"
          >
            تسجيل الدخول
          </Link>
          <Link 
            to="/signup" 
            className="inline-block bg-gray-200 text-gray-800 px-6 py-3 rounded-lg font-medium hover:bg-gray-300 transition-all"
          >
            إنشاء حساب جديد
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;
