import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserContext } from '../contexts/UserContext';
import { registerUser } from '../services/userService';
import logoImage from '../assets/527777837_24541226105495790_7478196119908693796_n 1.png';
import rightColumnImage from '../assets/signupImage.png';

const SignUp = () => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [grade, setGrade] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const { signUp, error } = useContext(UserContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      alert('كلمات المرور غير متطابقة');
      return;
    }
    if (!/^\d+$/.test(phone)) {
      alert('يرجى إدخال رقم هاتف صحيح (أرقام فقط)');
      return;
    }
    const name = `${firstName} ${lastName}`.trim();
    const userData = { name, email, phonenumber: phone, grade, password };
    const result = await signUp(userData);
    if (result.ok) {
      localStorage.setItem('signupSuccess', 'تم إنشاء الحساب بنجاح! يمكنك الآن تسجيل الدخول.');
      navigate('/signin', {
        state: { success: 'تم إنشاء الحساب بنجاح! يمكنك الآن تسجيل الدخول.' }
      });
    }
  };

  return (
    <div className="h-screen bg-white flex overflow-hidden">
      <div className="flex-1 flex items-start justify-end px-4 py-0 sm:px-6 lg:px-8 xl:px-12 overflow-y-auto">
        <div className="w-full max-w-2xl lg:w-[700px] flex flex-col items-end p-8 bg-white">
          <div className="text-center">
            <div className="inline-flex items-center justify-center mb-4">
              <img
                src={logoImage}
                alt="Babel Academy Logo"
                className="h-16 w-auto"
              />
            </div>
          </div>

          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold text-gray-800 mb-2">تسجيل طالب</h1>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="text-red-500 text-center mb-4">{error}</div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 xl:gap-8">
              <div>
                <label
                  htmlFor="lastName"
                  className="block text-right text-gray-700 text-lg font-bold mb-2"
                  dir="rtl"
                >
                  اللقب
                </label>
                <input
                  type="text"
                  id="lastName"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full px-8 sm:px-12 md:px-16 lg:px-20 xl:px-24 py-5 text-lg border border-gray-300 rounded-xl focus:ring-4 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-right"
                  required
                  dir="rtl"
                />
              </div>

              <div>
                <label
                  htmlFor="firstName"
                  className="block text-right text-gray-700 text-lg font-bold mb-2"
                  dir="rtl"
                >
                  الاسم الأول
                </label>
                <input
                  type="text"
                  id="firstName"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full px-8 sm:px-12 md:px-16 lg:px-20 xl:px-24 py-5 text-lg border border-gray-300 rounded-xl focus:ring-4 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-right"
                  required
                  dir="rtl"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="email"
                className="block text-right text-gray-700 text-lg font-bold mb-2"
                dir="rtl"
              >
                البريد الالكتروني
              </label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-8 sm:px-12 md:px-16 lg:px-20 xl:px-24 py-5 text-lg border border-gray-300 rounded-xl focus:ring-4 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-right"
                required
                dir="rtl"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 xl:gap-8">
              <div>
                <label
                  htmlFor="grade"
                  className="block text-right text-gray-700 text-lg font-bold mb-2"
                  dir="rtl"
                >
                  الفصل الدراسي
                </label>
                <select
                  id="grade"
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                  className="w-full px-8 sm:px-12 md:px-16 lg:px-20 xl:px-20 py-5 text-lg border border-gray-300 rounded-xl focus:ring-4 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-right"
                  required
                  dir="rtl"
                >
                  <option value="">اختر الفصل</option>
                  <option value="سنة خامسة ابتدائي">سنة خامسة ابتدائي</option>
                  <option value="سنة سادسة ابتدائي">سنة سادسة ابتدائي</option>
                  <option value="سنة سابعة أساسي">سنة سابعة أساسي</option>
                  <option value="سنة ثامنة أساسي">سنة ثامنة أساسي</option>
                  <option value="سنة تاسعة أساسي">سنة تاسعة أساسي</option>
                  <option value="سنة أولى ثانوي">سنة أولى ثانوي</option>
                  <option value="سنة ثانية ثانوي - شعبة العلوم التجريبية">سنة ثانية ثانوي - شعبة العلوم التجريبية</option>
                  <option value="سنة ثانية ثانوي - شعبة الآداب">سنة ثانية ثانوي - شعبة الآداب</option>
                  <option value="سنة ثانية ثانوي - شعبة الاقتصاد والتصرف">سنة ثانية ثانوي - شعبة الاقتصاد والتصرف</option>
                  <option value="سنة ثانية ثانوي - شعبة علوم الإعلامية">سنة ثانية ثانوي - شعبة علوم الإعلامية</option>
                  <option value="سنة ثالثة ثانوي - شعبة العلوم التجريبية">سنة ثالثة ثانوي - شعبة العلوم التجريبية</option>
                  <option value="سنة ثالثة ثانوي - شعبة الرياضيات">سنة ثالثة ثانوي - شعبة الرياضيات</option>
                  <option value="سنة ثالثة ثانوي - شعبة الآداب">سنة ثالثة ثانوي - شعبة الآداب</option>
                  <option value="سنة ثالثة ثانوي - شعبة الاقتصاد والتصرف">سنة ثالثة ثانوي - شعبة الاقتصاد والتصرف</option>
                  <option value="سنة ثالثة ثانوي - شعبة التقنية">سنة ثالثة ثانوي - شعبة التقنية</option>
                  <option value="سنة ثالثة ثانوي - شعبة علوم الإعلامية">سنة ثالثة ثانوي - شعبة علوم الإعلامية</option>
                  <option value="سنة رابعة ثانوي - شعبة العلوم التجريبية">سنة رابعة ثانوي - شعبة العلوم التجريبية</option>
                  <option value="سنة رابعة ثانوي - شعبة الرياضيات">سنة رابعة ثانوي - شعبة الرياضيات</option>
                  <option value="سنة رابعة ثانوي - شعبة الآداب">سنة رابعة ثانوي - شعبة الآداب</option>
                  <option value="سنة رابعة ثانوي - شعبة الاقتصاد والتصرف">سنة رابعة ثانوي - شعبة الاقتصاد والتصرف</option>
                  <option value="سنة رابعة ثانوي - شعبة التقنية">سنة رابعة ثانوي - شعبة التقنية</option>
                  <option value="سنة رابعة ثانوي - شعبة علوم الإعلامية">سنة رابعة ثانوي - شعبة علوم الإعلامية</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="phone"
                  className="block text-right text-gray-700 text-lg font-bold mb-2"
                  dir="rtl"
                >
                  الهاتف
                </label>
                <input
                  type="tel"
                  id="phone"
                  value={phone}
                  onChange={(e) => {
                    // Only allow numbers
                    const val = e.target.value.replace(/[^\d]/g, '');
                    setPhone(val);
                  }}
                  className="w-full px-8 sm:px-12 md:px-16 lg:px-20 xl:px-24 py-5 text-lg border border-gray-300 rounded-xl focus:ring-4 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-right"
                  required
                  dir="rtl"
                  pattern="\d*"
                  inputMode="numeric"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 xl:gap-8">
              <div>
                <label
                  htmlFor="confirmPassword"
                  className="block text-right text-gray-700 text-lg font-bold mb-2"
                  dir="rtl"
                >
                  تأكيد كلمة المرور
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    id="confirmPassword"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full px-8 sm:px-12 md:px-16 lg:px-20 xl:px-24 py-5 pr-16 text-lg border border-gray-300 rounded-xl focus:ring-4 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-right"
                    required
                    dir="rtl"
                  />
                  <button
                    type="button"
                    className="absolute left-5 top-1/2 transform -translate-y-1/2 text-2xl text-gray-500 hover:text-gray-700 focus:outline-none"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  >
                    {showConfirmPassword ? '🙈' : '👁'}
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="block text-right text-gray-700 text-lg font-bold mb-2"
                  dir="rtl"
                >
                  كلمة المرور
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    id="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-8 sm:px-12 md:px-16 lg:px-20 xl:px-24 py-5 pr-16 text-lg border border-gray-300 rounded-xl focus:ring-4 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-right"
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
            </div>

            <button
              type="submit"
              className="w-full bg-blue-600 text-white py-5 px-8 sm:px-12 md:px-16 lg:px-20 xl:px-24 text-xl rounded-xl font-bold hover:bg-blue-700 focus:ring-4 focus:ring-blue-500 focus:ring-offset-2 transition-all"
              dir="rtl"
            >
              تسجيل
            </button>
            <div className="text-center ">
              <span className="text-gray-700 text-base">لديك حساب بالفعل؟ </span>
              <a href="/signin" className="text-blue-600 text-base hover:underline">
                قم بتسجيل الدخول
              </a>
            </div>
          </form>
        </div>
      </div>

      <div className="hidden lg:block relative flex-1 h-screen">
        <img
          className="absolute inset-0 h-full w-full"
          src={rightColumnImage}
          alt="Babel Academy"
        />
      </div>
    </div>
  );
};

export default SignUp;
