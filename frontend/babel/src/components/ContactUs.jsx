import React, { useState } from 'react';


const ContactUs = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: ''
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    ////console.log('Contact form submitted:', formData);
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#FFFFFF' }}>
   

      <main className="max-w-7xl mx-auto py-12 px-6">
        <div className="text-center mb-12">
          <h1 className="text-3xl font-bold inline-block pb-2 border-b-2" dir="rtl" style={{ color: '#0044AD', borderColor: '#0044AD' }}>
            تواصل معنا
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div className="order-2 lg:order-1">
            <form onSubmit={handleSubmit} className="space-y-6" dir="rtl">
              <div>
                <label className="block text-right text-sm font-medium mb-2" style={{ color: '#273553' }}>
                  الاسم الكامل
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border rounded-lg text-right focus:outline-none focus:ring-2"
                  style={{ 
                    borderColor: '#273553',
                    backgroundColor: '#FFFFFF'
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#0044AD';
                    e.target.style.boxShadow = `0 0 0 2px rgba(0, 68, 173, 0.2)`;
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = '#273553';
                    e.target.style.boxShadow = 'none';
                  }}
                  placeholder="أدخل اسم "
                  required
                />
              </div>

              <div>
                <label className="block text-right text-sm font-medium mb-2" style={{ color: '#273553' }}>
                  البريد الإلكتروني
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border rounded-lg text-right focus:outline-none focus:ring-2"
                  style={{ 
                    borderColor: '#273553',
                    backgroundColor: '#FFFFFF'
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#0044AD';
                    e.target.style.boxShadow = `0 0 0 2px rgba(0, 68, 173, 0.2)`;
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = '#273553';
                    e.target.style.boxShadow = 'none';
                  }}
                  required
                />
              </div>

              <div>
                <label className="block text-right text-sm font-medium mb-2" style={{ color: '#273553' }}>
                  رقم الهاتف
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border rounded-lg text-right focus:outline-none focus:ring-2"
                  style={{ 
                    borderColor: '#273553',
                    backgroundColor: '#FFFFFF'
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#0044AD';
                    e.target.style.boxShadow = `0 0 0 2px rgba(0, 68, 173, 0.2)`;
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = '#273553';
                    e.target.style.boxShadow = 'none';
                  }}
                  placeholder="216 000 00 00"
                  required
                />
              </div>

              <div>
                <label className="block text-right text-sm font-medium mb-2" style={{ color: '#273553' }}>
                  رسالتك
                </label>
                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleInputChange}
                  rows="5"
                  className="w-full px-4 py-3 border rounded-lg text-right resize-none focus:outline-none focus:ring-2"
                  style={{ 
                    borderColor: '#273553',
                    backgroundColor: '#FFFFFF'
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#0044AD';
                    e.target.style.boxShadow = `0 0 0 2px rgba(0, 68, 173, 0.2)`;
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = '#273553';
                    e.target.style.boxShadow = 'none';
                  }}
                  placeholder="رسالتك"
                  required
                ></textarea>
              </div>

              <button
                type="submit"
                className="w-full py-3 px-6 rounded-lg font-semibold transition duration-300"
                style={{ 
                  backgroundColor: '#0044AD',
                  color: '#FFFFFF'
                }}
                onMouseEnter={(e) => {
                  e.target.style.backgroundColor = '#273553';
                }}
                onMouseLeave={(e) => {
                  e.target.style.backgroundColor = '#0044AD';
                }}
              >
                إرسال
              </button>
            </form>
          </div>

          <div className="order-1 lg:order-2">
            <div className="bg-gray-200 rounded-lg overflow-hidden mb-6" style={{ height: '300px' }}>
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3193.4444444444444!2d10.1815!3d36.8065!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMzbCsDQ4JzIzLjQiTiAxMMKwMTAnNTMuNCJF!5e0!3m2!1sen!2stn!4v1640000000000!5m2!1sen!2stn"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Location Map"
              ></iframe>
            </div>

            <div className="space-y-4" dir="rtl">
              <div className="flex items-center justify-end space-x-3 space-x-reverse">
                <span style={{ color: '#273553' }}>عنوان:</span>
                <span style={{ color: '#273553' }}>تونس العاصمة</span>
              </div>
              
              <div className="flex items-center justify-end space-x-3 space-x-reverse">
                <span style={{ color: '#273553' }}>الهاتف:</span>
                <span style={{ color: '#273553' }} className="font-mono">216 000 00 00</span>
              </div>
              
              <div className="flex items-center justify-end space-x-3 space-x-reverse">
                <span style={{ color: '#273553' }}>البريد الإلكتروني:</span>
                <span style={{ color: '#273553' }}>info@babel.tn</span>
              </div>
            </div>

            <div className="flex justify-end space-x-4 space-x-reverse mt-6">
              <a href="#" className="text-blue-600 hover:text-blue-800">
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z"/>
                </svg>
              </a>
              <a href="#" className="text-blue-600 hover:text-blue-800">
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M22.46 6c-.77.35-1.6.58-2.46.69.88-.53 1.56-1.37 1.88-2.38-.83.5-1.75.85-2.72 1.05C18.37 4.5 17.26 4 16 4c-2.35 0-4.27 1.92-4.27 4.29 0 .34.04.67.11.98C8.28 9.09 5.11 7.38 3 4.79c-.37.63-.58 1.37-.58 2.15 0 1.49.75 2.81 1.91 3.56-.71 0-1.37-.2-1.95-.5v.03c0 2.08 1.48 3.82 3.44 4.21a4.22 4.22 0 0 1-1.93.07 4.28 4.28 0 0 0 4 2.98 8.521 8.521 0 0 1-5.33 1.84c-.34 0-.68-.02-1.02-.06C3.44 20.29 5.7 21 8.12 21 16 21 20.33 14.46 20.33 8.79c0-.19 0-.37-.01-.56.84-.6 1.56-1.36 2.14-2.23z"/>
                </svg>
              </a>
              <a href="#" className="text-blue-600 hover:text-blue-800">
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12.017 0C5.396 0 .029 5.367.029 11.987c0 5.079 3.158 9.417 7.618 11.174-.105-.949-.199-2.403.041-3.439.219-.937 1.406-5.957 1.406-5.957s-.359-.219-.359-1.219c0-1.142.662-1.995 1.488-1.995.702 0 1.041.219 1.041 1.219 0 .219-.219 1.405-.359 2.187-.219.937.219 1.716 1.156 1.716 1.384 0 2.466-1.458 2.466-3.566 0-1.863-1.342-3.161-3.251-3.161-2.212 0-3.51 1.658-3.51 3.371 0 .668.258 1.384.577 1.772.063.077.072.145.053.224-.058.239-.188.759-.214.863-.034.134-.111.162-.257.098-1.249-.581-2.03-2.407-2.03-3.874 0-3.161 2.296-6.063 6.624-6.063 3.474 0 6.172 2.476 6.172 5.789 0 3.454-2.177 6.234-5.198 6.234-1.015 0-1.971-.527-2.297-1.156l-.624 2.378c-.226.869-.835 1.958-1.244 2.621.937.29 1.931.446 2.962.446 6.624 0 11.99-5.367 11.99-11.987C24.007 5.367 18.641.001 12.017.001z"/>
                </svg>
              </a>
            </div>
          </div>
        </div>
      </main>

     
    </div>
  );
};

export default ContactUs;
