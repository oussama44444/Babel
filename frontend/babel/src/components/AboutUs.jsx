import React from 'react';

import NavBar from './NavBar';
import im1 from '../assets/ab9c06c224ea70b70a11bfb32fd4bb9230161b4e (1).jpg'
import im2 from '../assets/50d8b9848f3658e46b0a92e9d6bd9be002d7ed3b (1).jpg'
import im3 from '../assets/9c3f521a2828a9736f59a1fb3883895db9fd77c3 (1).jpg'
import lant from '../assets/8f042ddce3c357128c89065c86cd1f712ba47bcb.jpg'
import note from '../assets/aa22a893e7206f7768a88aad4627e7a7f1a602d8.jpg'
import shake from '../assets/21e7f64ea3389356d8d29ea5a5b644b2b9ef10c6.jpg'
import team from '../assets/5af510009572481899fed5590e72e4fb06ea8db6.jpg'
import draw from '../assets/294b401babe618c649a0666052866a7864cab5e5.jpg'
import fing from '../assets/4fbc25ec1d74e7d75a286922278d672fcec961ae.jpg'
import white from '../assets/2825128a3d00e4c683bdc5ab47860a70815abba8.jpg'
import red from '../assets/46b822574d5641a6170cb56e3113ca34c7baf044.jpg'
import { useNavigate } from 'react-router-dom';
const AboutUs = () => {
  const navigate = useNavigate();

  const handleNavigate = () => {
    navigate('/contact');
  };
  const handleJoin = () => {
    navigate('/signup');}
  
  return (
    <div className="min-h-screen" style={{ backgroundColor: '#FFFFFF' }}>
      <main className="mx-auto py-6 sm:py-8 lg:py-12 px-4 sm:px-5 lg:px-6">
    <section className="mb-6 sm:mb-8 md:mb-12 lg:mb-16">
  <div className="grid grid-cols-1 pt-3 sm:pt-4 md:pt-5 lg:pt-7 sm:translate-x-5 md:translate-x-10 lg:translate-x-40 lg:grid-cols-2 gap-4 sm:gap-6 md:gap-8 lg:gap-12 items-center">
    <div className="order-2 lg:order-1 px-3 sm:px-4 md:px-6 lg:px-0" dir="rtl">
      <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold mb-3 sm:mb-4 md:mb-5 lg:mb-6 inline-block pb-1 sm:pb-2">
        من نحن؟
      </h2>
      <p className="text-sm sm:text-base md:text-lg lg:text-xl leading-relaxed sm:leading-relaxed whitespace-break-spaces mb-4 sm:mb-5 md:mb-6">
                
 نحن منصة تعليمية إلكترونية متخصصة في دعم طلاب البكالوريا في رحلتهم نحو النجاح والتفوق. نسعى لتقديم محتوى تعليمي عالي الجودة و كتب جيدة للتعليم في كل المستوايات الدراسية، يغطي مختلف المواد الدراسية وفقًا للمنهج الرسمي، مع التركيز على تبسيط المفاهيم وتقديمها بأسلوب يساعد الطلاب على الفهم والاستيعاب، لا الحفظ والتلقين. <p className='not-md:hidden'>
تأسست منصتنا على يد فريق من التربويين والمختصين في المجال التعليمي، ممن يؤمنون بأن التعليم ليس مجرد نقل للمعلومة، بل هو بناء لقدرات الطالب وتوجيهه نحو التفكير النقدي والنجاح الذاتي. نستخدم في منصتنا أحدث الوسائل التفاعلية، من دروس مصورة، وملخصات مركزة، واختبارات تقييم ذاتي، إلى أدوات متابعة الأداء وجداول دراسية مرنة تساعد الطالب على تنظيم وقته بشكل فعّال.</p>
      </p>
      
      <button onClick={handleJoin}
        className="mt-2 h-10 sm:h-12 md:h-14 w-36 sm:w-40 px-4 sm:px-6 md:px-8 py-1 sm:py-2 md:py-3 rounded-full font-bold text-base sm:text-lg transition duration-300"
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
        ابدأ الان 🡰
      </button>
    </div>
    <div className="order-1 pt-3 sm:pt-4 md:pt-5 lg:pt-7 lg:order-2">
      <div className="relative mx-auto grid grid-cols-2">
        <div className="hidden lg:block absolute -top-48 left-20 w-[420px] h-[425px] translate-y-20 translate-x-4 bg-gradient-to-br from-blue-800 to-blue-50 rounded-lg -z-10"></div>
        <div className="rounded-lg -translate-y-8 sm:-translate-y-10 md:-translate-y-16 lg:-translate-y-33 translate-x-5 sm:translate-x-10 md:translate-x-50 lg:translate-x-55 w-32 sm:w-40 md:w-50 lg:w-85 h-24 sm:h-30 md:h-35 lg:h-55 overflow-hidden shadow-lg">
          <img src={im1} alt="About Us Image 1" className="w-full h-full object-cover"/>
        </div>
        <div className="rounded-lg translate-y-2 sm:translate-y-10 md:translate-y-12 lg:translate-y-28 w-32 sm:w-40 md:w-50 lg:w-85 h-24 sm:h-30 md:h-35 lg:h-55 -translate-x-5 sm:-translate-x-10 md:-translate-x-20 lg:-translate-x-77 overflow-hidden shadow-lg">
          <img src={im2} alt="About Us Image 2" className="w-full h-full object-cover"/>
        </div>
      </div>
    </div>
  </div>
</section>

        <section className="mb-8 sm:mb-12 lg:mb-16">
          <div className="text-center mt-20 sm:mt-30 lg:mt-40 mb-6 sm:mb-8 lg:mb-12">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold inline-block translate-x-5 sm:translate-x-10 lg:translate-x-15" dir="rtl">
              أهدافنا
            </h2>
          </div>
          <div className="relative group transition-transform duration-300 cursor-pointer rounded-3xl overflow-hidden">
            <img 
              src={im3} 
              alt="" 
              className="object-cover h-40 sm:h-70 lg:h-110 w-full sm:w-300 lg:w-360 mx-2 sm:mx-5 lg:mx-10 rounded-3xl"
            />
            <div className="absolute inset-0 bg-black lg:h-110 lg:w-360 mx-10 opacity-0 group-hover:opacity-50 transition-opacity duration-300 rounded-3xl"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="inline-flex lg:opacity-0 lg:group-hover:opacity-100 transition-opacity duration-800 items-center justify-center rounded-full bg-yellow-400 h-16 w-16">
                <svg
                  className="w-8 h-8 bg-transparent"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <polygon points="8,5 19,12 8,19" />
                </svg>
              </span>
            </div>
          </div>
        </section>

       <section className="mb-20 sm:mb-30 lg:mb-40">
  <div className="grid grid-cols-1 pt-5 sm:pt-6 lg:pt-7 lg:grid-cols-2 gap-8 sm:gap-10 lg:gap-12 items-center">
    <div className="order-1 pr-3 sm:pr-4 lg:pr-5 lg:order-2" dir="rtl">
      <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-4 sm:mb-5 lg:mb-6 inline-block pb-1 sm:pb-2">
        رسالتنا
      </h2>
      <p className="text-base sm:text-lg leading-relaxed whitespace-break-spaces mb-4 sm:mb-5 lg:mb-6">
        
 في منصتنا، نؤمن بأن التعليم هو المفتاح الحقيقي لبناء مستقبل مشرق، وأن لكل طالب وطالبة الحق في الوصول إلى موارد تعليمية عالية الجودة، بغض النظر عن مكانهم أو ظروفهم. <p className='not-md:hidden'> رسالتنا هي تمكين طلاب البكالوريا من النجاح والتفوق من خلال تقديم محتوى تعليمي موثوق، مبسط، ومتجدد، يواكب المناهج الدراسية ويعزز الفهم العميق لا الحفظ السطحي. نحن لا نقدم فقط معلومات، بل نمنح الطلاب أدوات التفكير، والتخطيط، والمراجعة الذكية التي يحتاجونها لعبور هذه المرحلة المهمة بثقة وثبات.</p>
      </p>
    </div>
    <div className="order-2 pt-5 sm:pt-6 lg:pt-7 lg:order-1">
      <div className="relative mx-auto grid grid-cols-2 sm:translate-x-1">
        <div className="rounded-lg -translate-y-3 sm:-translate-y-4 lg:-translate-y-5 z-10 translate-x-10 sm:translate-x-20 lg:translate-x-84 w-40 sm:w-55 lg:w-70 h-25 sm:h-35 lg:h-45 overflow-hidden shadow-lg">
          <img 
            src={lant}
            alt="About Us Image 1" 
            className="w-full h-full object-cover"
          />
        </div>

        <div className="rounded-lg translate-y-10 sm:translate-y-15 lg:translate-y-20 w-40 sm:w-55 lg:w-70 h-25 sm:h-35 lg:h-45 -translate-x-10 sm:-translate-x-25 lg:-translate-x-50 overflow-hidden shadow-lg">
          <img 
            src={note} 
            alt="About Us Image 2" 
            className="w-full h-full object-cover"
          />
        </div>
      </div>
    </div>
  </div>
</section>


        
        <section className="mb-12 sm:mb-16 lg:mb-20">
  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-10 lg:gap-12 items-center">
    <div className="order-1 lg:order-1" dir="rtl">
      <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold -translate-y-3 sm:-translate-y-5 lg:-translate-y-7 inline-block pb-1 sm:pb-2">
        فريقنا
      </h2>
      <p className="text-base sm:text-lg pl-4 sm:pl-6 lg:pl-10 leading-relaxed whitespace-break-spaces mb-4 sm:mb-5 lg:mb-6">
        
 يتكوّن فريقنا من نخبة من الأساتذة والمربين المتخصصين في مختلف المواد الدراسية، إلى جانب مطوري محتوى رقمي وخبراء في تصميم تجارب التعلم. نعمل بروح واحدة، وبتنسيق تام، لنضمن أن كل جزء من المنصة يعكس جودة واحترافية عالية. <p className='not-md:hidden'> نحن نتابع باستمرار تغيّرات البرامج التعليمية، ونقوم بتحديث المحتوى ليتماشى مع أحدث التعديلات والاحتياجات الفعلية للطلاب. فريقنا لا يعمل فقط على إنتاج المحتوى، بل يضع الطالب في قلب كل قرار يتخذه، لضمان تجربة تعليمية متميزة وشخصية.</p>
      </p>
    </div>
    
    <div className="order-2 pt-5 sm:pt-10 md:pt-15 lg:pt-20 lg:order-2">
      <div className="relative mx-auto grid grid-cols-2 sm:translate-x-1">
        <div className="rounded-lg -translate-y-10 sm:-translate-y-18 lg:-translate-y-27 z-10 translate-x-10 sm:translate-x-40 lg:translate-x-95 w-40 sm:w-55 lg:w-70 h-25 sm:h-35 lg:h-45 overflow-hidden shadow-lg">
          <img 
            src={shake}
            alt="Team Image 1" 
            className="w-full h-full object-cover"
          />
        </div>

        <div className="rounded-lg -translate-y-1 w-40 sm:w-55 lg:w-70 h-25 sm:h-35 lg:h-45 -translate-x-10 sm:-translate-x-25 lg:-translate-x-39 overflow-hidden shadow-lg">
          <img 
            src={team} 
            alt="Team Image 2" 
            className="w-full h-full object-cover"
          />
        </div>
      </div>
    </div>
  </div>
</section>

<section className="mb-20 sm:mb-32 lg:mb-40">
  <div className="grid grid-cols-1 pt-5 sm:pt-6 lg:pt-7 lg:grid-cols-2 gap-8 sm:gap-10 lg:gap-12 items-center">
    <div className="order-1 pr-3 sm:pr-4 lg:pr-5 lg:order-2" dir="rtl">
      <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-4 sm:mb-5 lg:mb-6 inline-block pb-1 sm:pb-2">
        رؤيتنا
      </h2>
      <p className="text-base sm:text-lg leading-relaxed whitespace-pre-wrap mb-4 sm:mb-5 lg:mb-6">
        
 رؤيتنا هي أن نكون الخيار الأول لكل طالب بكالوريا يسعى لتحقيق نتائج ممتازة بثقة واستعداد كامل. أما رسالتنا، فهي تسهيل الوصول إلى المعرفة، وتقديم الدعم الأكاديمي والنفسي اللازم لكل طالب، أينما كان، وفي أي وقت يحتاج فيه للمساعدة.
      </p>
    </div>
    
    <div className="order-2 pt-5 sm:pt-6 lg:pt-7 lg:order-1">
      <div className="relative mx-auto grid grid-cols-2 sm:translate-x-1">
        <div className="rounded-lg -translate-y-3 sm:-translate-y-4 lg:-translate-y-5 z-10 translate-x-10 sm:translate-x-30 lg:translate-x-84 w-40 sm:w-55 lg:w-70 h-25 sm:h-35 lg:h-45 overflow-hidden shadow-lg">
          <img 
            src={draw}
            alt="Vision Image 1" 
            className="w-full h-full object-cover"
          />
        </div>

        <div className="rounded-lg translate-y-10 sm:translate-y-15 lg:translate-y-20 w-40 sm:w-55 lg:w-70 h-25 sm:h-35 lg:h-45 -translate-x-10 sm:-translate-x-30 lg:-translate-x-50 overflow-hidden shadow-lg">
          <img 
            src={fing} 
            alt="Vision Image 2" 
            className="w-full h-full object-cover"
          />
        </div>
      </div>
    </div>
  </div>
</section>
      

      
        <section className="mb-12 sm:mb-16 lg:mb-20">
  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-10 lg:gap-12 items-center">
    <div className="order-1 lg:order-1" dir="rtl">
      <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold -translate-y-3 sm:-translate-y-5 lg:-translate-y-7 inline-block">
        لماذا نحن؟
      </h2>
      <p className="text-base sm:text-lg whitespace-pre-line pl-4 sm:pl-6 lg:pl-10 leading-relaxed mb-4 sm:mb-5 lg:mb-6">
        لأننا لا نُقدّم مجرد منصة تعليمية، بل نبني مجتمعًا دراسيًا متكاملاً، يُشجّع على التعلم الذاتي، ويحفّز على الإنجاز والتفوّق. نقدم تجربة فريدة تعتمد على التفاعل، التنظيم الذكي، والدعم المتواصل. نُميز أنفسنا بجودة المحتوى، سهولة الاستخدام، وملاءمة جميع المواد للمستويات المختلفة. <p className='not-md:hidden'> بالإضافة إلى ذلك، نتيح للطلاب التعلّم في أي وقت ومن أي مكان، مع إمكانية تتبع تطورهم وتحديد نقاط قوتهم وضعفهم. لهذا، اختارنا آلاف الطلاب كوجهتهم التعليمية الموثوقة، ونحن نطمح لنكون شركاء نجاح لكل طالب يسعى للتميّز.</p>
      </p>
    </div>
    
    <div className="order-2 pt-5 sm:pt-10 md:pt-15 lg:pt-20 lg:order-2">
      <div className="relative mx-auto grid grid-cols-2 sm:translate-x-1">
        <div className="rounded-lg -translate-y-10 sm:-translate-y-18 lg:-translate-y-27 z-10 translate-x-10 sm:translate-x-40 lg:translate-x-95 w-40 sm:w-55 lg:w-70 h-25 sm:h-35 lg:h-45 overflow-hidden shadow-lg">
          <img 
            src={white}
            alt="Why Us Image 1" 
            className="w-full h-full object-cover"
          />
        </div>

        <div className="rounded-lg -translate-y-1 w-40 sm:w-55 lg:w-70 h-25 sm:h-35 lg:h-45 -translate-x-10 sm:-translate-x-25 lg:-translate-x-39 overflow-hidden shadow-lg">
          <img 
            src={red} 
            alt="Why Us Image 2" 
            className="w-full h-full object-cover"
          />
        </div>
      </div>
    </div>
  </div>
</section>

      <button 
  onClick={handleNavigate} 
  className="mx-auto cursor-pointer block font-bold text-lg bg-blue-800 hover:bg-blue-900 text-white w-40 sm:w-45 px-6 py-3 rounded-full transition-colors duration-200"
>
  🗨 تواصل معنا
</button>
      </main>

     
    </div>
  );
};

export default AboutUs;

