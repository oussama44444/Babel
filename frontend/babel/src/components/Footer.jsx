import React from "react";
import logo from '../assets/44555e1c43b7ed44dd6b20f321bf2e4161e3afb5.png'
import app from '../assets/itunes-app-store-apple-logo-portable-network-graphics-png-favpng-UKEpRYur5ivzhqLqVM99XbTAq-removebg-preview.png'
import store from '../assets/Google_Play_Store_badge_EN.svg-removebg-preview.png'
const Footer = () => {
  return (
    <footer className="bg-[#0399b7] text-white pt-8 sm:pt-10 lg:pt-12 pb-6 relative h-auto not-md:h-170 md:h-125 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-wrap justify-between text-right">
        <div className="w-full sm:w-1/2 lg:w-1/5 mb-8 sm:mb-0 md:-translate-x-30 lg:translate-x-10 sm:translate-y-10 lg:translate-y-20 sm:translate-x-5 ">
          <h3 className="font-bold text-xl sm:text-2xl mb-4 lg:mb-5">معلومات الاتصال</h3>
          <ul className="space-y-4 sm:space-y-5 lg:space-y-7">
            <li>البريد الإلكتروني:</li>
            <li>الهاتف:</li>
          </ul>
        </div>

        <div className="w-full sm:w-1/2 lg:w-1/5 mb-8 sm:mb-0 sm:translate-y-10 lg:translate-y-20 sm:translate-x-8 lg:translate-x-15 md:-translate-x-30 ">
          <h3 className="font-bold text-xl sm:text-2xl mb-4 lg:mb-5 ">روابط التواصل الاجتماعي</h3>
          <ul className="space-y-4 sm:space-y-5 lg:space-y-7">
            <li>تابعنا على فيسبوك</li>
            <li>تابعنا على إنستغرام</li>
          </ul>
        </div>

        <div className="w-full sm:w-1/2  md:translate-y-20 md:-translate-x-30 lg:translate-x-10 lg:w-1/5 mb-8 sm:mb-0 sm:translate-y-10 lg:translate-y-20">
          <h3 className="font-bold text-xl sm:text-2xl mb-4 lg:mb-5">الدعم والخدمات</h3>
          <ul className="space-y-4 sm:space-y-5 lg:space-y-7">
            <li>مركز المساعدة</li>
            <li>كيفية إنشاء ملفك</li>
            <li>خدمات الدعم</li>
          </ul>
        </div>

        <div className="w-full sm:w-1/2 lg:w-1/4 mb-8 sm:mb-0 sm:translate-y-10 lg:translate-y-20 sm:translate-x-15 lg:translate-x-25">
          <p className="text-lg sm:text-xl not-lg:hidden lg:text-2xl leading-8 sm:leading-9 lg:leading-10">
            ابدأ تعلمك الإلكتروني في دقائق مع منصتنا
            سواء كنت مبتدئًا أو محترفًا، نوفر لك
            الأدوات التي تحتاجها للدراسة عبر الإنترنت
            بسهولة.
          </p>
          <div className="flex md:translate-x-25  gap-4 justify-center sm:justify-start sm:translate-x-30 lg:translate-x-60 pt-5">
            <a href="#" aria-label="Facebook" className="hover:opacity-80">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-7 w-7 rounded-4xl"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M22.675 0h-21.35C.593 0 0 .592 0 1.326v21.348C0 23.407.592 24 1.326 24H12.82v-9.294H9.692v-3.622h3.128V8.414c0-3.1 1.894-4.788 4.659-4.788 1.325 0 2.464.099 2.797.143v3.24l-1.918.001c-1.504 0-1.796.715-1.796 1.763v2.313h3.59l-.467 3.622h-3.123V24h6.116c.733 0 1.325-.592 1.325-1.326V1.326C24 .592 23.408 0 22.675 0z" />
              </svg>
            </a>
            <a href="#" aria-label="Instagram" className="hover:opacity-80">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-7 w-7 rounded-4xl"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M7.75 2A5.75 5.75 0 0 0 2 7.75v8.5A5.75 5.75 0 0 0 7.75 22h8.5A5.75 5.75 0 0 0 22 16.25v-8.5A5.75 5.75 0 0 0 16.25 2h-8.5zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm5.25-1.75a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5z" />
              </svg>
            </a>
          </div>
          <div className="flex lg:translate-x-1  md:-translate-x-30 gap-4 mt-8 justify-center sm:justify-start">
            <a
              href="#"
              className="h-12"
              aria-label="Google Play"
              target="_blank"
              rel="noopener noreferrer"
            >
              <img
                src={store}
                alt="Google Play Store"
                className="h-11 w-70  -translate-y-4 translate-x-5"
              />
            </a>
            <a
              href="#"
              className="h-12"
              aria-label="App Store"
              target="_blank"
              rel="noopener noreferrer"
            >
              <img
                src={app}
                alt="Apple App Store"
                className="h-18 w-70 -translate-y-7 translate-x-5"
              />
            </a>
          </div>
        </div>
      </div>

      <div className="md:absolute md:-top-10 md:right-0 not-md:-translate-y-190">
        <img
          src={logo}
          alt="Babel Academy Logo"
          className="h-40 w-35 sm:h-50 sm:w-40 lg:h-60 lg:w-50"
        />
      </div>

      <div className="text-center text-white/60 mt-8 sm:mt-12 lg:mt-16 border-t border-white/40 rounded-t-full w-full sm:w-700 lg:w-900 h-auto sm:h-300 lg:h-400 md:h-20 not-lg:translate-y-20 -translate-x-1/2 sm:-translate-x-150 md:-translate-x-250 not-md:hidden pt-4">
        <p className="text-base sm:text-lg">
          جميع الحقوق محفوظة © 2025 
        </p>
      </div>
     
    </footer>
  );
};

export default Footer;
 
