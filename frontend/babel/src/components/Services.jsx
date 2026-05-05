import React from 'react';
import im1 from '../assets/2f32d3a9082c2e2832481561feec93a5e5c5e8d6.png'
import im2 from '../assets/Capture d’écran 2025-08-09 033115.png'
import im3 from '../assets/Capture d’écran 2025-08-09 033047.png'
import im4 from '../assets/Capture d’écran 2025-08-09 033014.png'


const Services = () => {
  return (
    <div className="min-h-screen" style={{ backgroundColor: '#FFFFFF' }}>
   

      <main className="max-w-7xl mx-auto py-12 px-6">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold inline-block pb-2 border-b-2" dir="rtl" style={{ color: '#0044AD', borderColor: '#0044AD' }}>
            خدماتنا
          </h1>
          <p className="mt-6 text-lg max-w-3xl mx-auto" dir="rtl" style={{ color: '#273553' }}>
            نقدم مجموعة شاملة من الخدمات التعليمية المتميزة في اللغة العربية السوية لجميع الأعمار والمستويات
          </p>
        </div>

        <section className="mb-20">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="order-2 lg:order-1" dir="rtl">
              <h2 className="text-3xl font-bold mb-6" style={{ color: '#0044AD' }}>
           اختبارات تفاعلية محاكية للامتحانات الرسمية
              </h2>
              <p className="text-lg leading-relaxed mb-6" style={{ color: '#273553' }}>
             نقدم مجموعة من الاختبارات المصممة بعناية وفق نماذج البكالوريا الرسمية، تشمل مختلف المواد والمستويات. تساعد هذه الاختبارات الطلاب على قياس مستواهم الحقيقي، واكتساب الثقة قبل دخول الامتحان النهائي، مع تصحيح فوري وتغذية راجعة لتحسين الأداء.
              </p>
              <button 
                className="px-8 py-3 rounded-lg font-semibold transition duration-300"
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
                اعرف المزيد
              </button>
            </div>
            <div className="order-1 lg:order-2">
              <div className="relative">
                <div className="rounded-lg overflow-hidden ">
                  <img 
                    src={im1}
                    alt="استراتيجيات تعليمية متقدمة" 
                    className="w-full  object-cover"
                  />
                </div>
                <div className="absolute -bottom-4 -right-4 w-20 h-20 rounded-full flex items-center justify-center shadow-lg" style={{ backgroundColor: '#FDDE5A' }}>
                  <span className="text-2xl">📚</span>
                </div>
              </div>
            </div>
          </div>
        </section>

      <section className="mb-20">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
           
            <div className="order-2 lg:order-1">
              <div className="relative">
                <div className="rounded-lg overflow-hidden ">
                  <img 
                    src={im2} 
                    alt="استراتيجيات تعليمية متقدمة" 
                    className="w-full  object-cover"
                  />
                </div>
                <div className="absolute -bottom-4 -right-4 w-20 h-20 rounded-full flex items-center justify-center shadow-lg" style={{ backgroundColor: '#FDDE5A' }}>
                  <span className="text-2xl">📚</span>
                </div>
              </div>
            </div>
              <div className="order-1 lg:order-2" dir="rtl">
              <h2 className="text-3xl font-bold mb-6" style={{ color: '#0044AD' }}>
  التقييمات والاختبارات والامتحانات
              </h2>
              <p className="text-lg leading-relaxed mb-6" style={{ color: '#273553' }}>
            نوفر للطلاب نظام تتبع ذكي لأدائهم الدراسي، يقدّم تقارير مفصّلة توضح نقاط القوة والضعف في كل مادة. تتيح هذه الخدمة للطلاب وضع خطة دراسية مخصصة بناءً على بيانات دقيقة وتحليلات مفيدة.
              </p>
              <button 
                className="px-8 py-3 rounded-lg font-semibold transition duration-300"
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
                اعرف المزيد
              </button>
            </div>
          </div>
         
        </section>                
    
      <section className="mb-20">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="order-2 lg:order-1" dir="rtl">
              <h2 className="text-3xl font-bold mb-6" style={{ color: '#0044AD' }}>
        ملخصات مركزة وشاملة
              </h2>
              <p className="text-lg leading-relaxed mb-6" style={{ color: '#273553' }}>
            نوفر ملخصات مبسطة ومنظمة تغطي أهم المفاهيم والنقاط الأساسية في كل مادة. تم إعدادها من قِبل أساتذة مختصين لتساعد الطالب على مراجعة المحتوى بسرعة وفعالية، خاصة خلال فترات ما قبل الامتحانات.
              </p>
              <button 
                className="px-8 py-3 rounded-lg font-semibold transition duration-300"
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
                اعرف المزيد
              </button>
            </div>
            <div className="order-1 lg:order-2">
              <div className="relative">
                <div className="rounded-lg overflow-hidden">
                  <img 
                    src={im3} 
                    alt="استراتيجيات تعليمية متقدمة" 
                    className="w-full object-cover"
                  />
                </div>
                <div className="absolute -bottom-4 -right-4 w-20 h-20 rounded-full flex items-center justify-center shadow-lg" style={{ backgroundColor: '#FDDE5A' }}>
                  <span className="text-2xl">📚</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      <section className="mb-20">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="order-1 lg:order-2" dir="rtl">
              <h2 className="text-3xl font-bold mb-6" style={{ color: '#0044AD' }}>
           دروس فيديو تعليمية بجودة عالية
              </h2>
              <p className="text-lg leading-relaxed mb-6" style={{ color: '#273553' }}>
             يمكن للطلاب الوصول إلى مكتبة من الفيديوهات التعليمية التي تشرح الدروس بطريقة سهلة وتفاعلية. تُمكّن هذه الدروس الطالب من فهم المواضيع الصعبة بطريقة مرئية وعملية، مع أمثلة وتطبيقات حقيقية من الامتحانات السابقة.
              </p>
              <button 
                className="px-8 py-3 rounded-lg font-semibold transition duration-300"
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
                اعرف المزيد
              </button>
            </div>
            <div className="order-2 lg:order-1">
              <div className="relative">
                <div className="rounded-lg overflow-hidden ">
                  <img 
                    src={im4}
                    alt="استراتيجيات تعليمية متقدمة" 
                    className="w-full  object-cover"
                  />
                </div>
                <div className="absolute -bottom-4 -right-4 w-20 h-20 rounded-full flex items-center justify-center shadow-lg" style={{ backgroundColor: '#FDDE5A' }}>
                  <span className="text-2xl">📚</span>
                </div>
              </div>
            </div>
          </div>
        </section>   
      </main>

    
    </div>
  );
};

export default Services;
