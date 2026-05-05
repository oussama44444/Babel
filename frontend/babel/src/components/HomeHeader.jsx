
import bookstore from '../assets/Book_Store_Web_Concept_1-removebg-preview (1) 1.png'
import notif1 from '../assets/Group 10.png'
import notif2 from '../assets/Group 13.png'
import notif3 from '../assets/Group 7.png'
export default function HomeHeader() {
  return (
    <header className="md:min-h-[700.25px]  h-150 bg-customcyan bg-[#0097B2] w-full relative overflow-hidden">
      
      <div className="mx-auto flex-col">
        
        <div className="absolute left-0 -top-16 sm:-top-20 pl-20 flex items-end z-10">
          <img 
            src={bookstore} 
            alt="Happy student" 
            className="lg:h-[700px] lg:w-[750px] sm:h-[80%] max-h-[550px] object-contain object-bottom lg:translate-y-62 translate-y-117 md:translate-y-80 lg:opacity-100 opacity-40" 
          />
        </div>

       
        <div className="relative z-10 mx-2   transition-all">
          <img 
            src={notif1}
            alt="Small image 1"
            className="lg:translate-y-92 lg:translate-x-125 w-24 h-10 md:w-70 md:h-20 translate-y-130 not-lg:opacity-25 translate-x-40  rounded-lg shadow-lg"
          />
        </div>
        
     
        <div className="relative z-10 mx-2 transform  transition-all">
          <img 
            src={notif2}
            alt="Small image 2"
            className="w-24 h-10 lg:translate-y-100 lg:translate-x-25 md:w-55 md:h-30 translate-y-110 not-lg:opacity-25 translate-x-10  rounded-lg shadow-lg"
          />
        </div>
        
       
        <div className="relative z-10 mx-2 transform  transition-all">
          <img 
            src={notif3}
            alt="Small image 3"
            className=" lg:-translate-y-7 lg:translate-x-25 translate-y-85 not-lg:opacity-25 translate-x-50 w-24 h-10 md:w-50 md:h-18  rounded-lg shadow-lg"
          />
        
      </div>
        <div className="absolute  md:right-10 top-30 w-full md:w-1/2 p-2 md:pr-12">
          <h1 className="text-white  text-2xl lg:text-5xl font-bold leading-none md:leading-relaxed" dir="rtl">
            <span className="block leading-tight"> ادرس بذكاء، لا بجهد. اكتشف كتبًا  </span>
            <span className="block leading-tight">وموارد بكالوريا عالية الجودة لمساعدتك</span>
            <span className="block leading-tight pb-15">على تحقيق أهدافك الأكاديمية.</span>
          </h1>

          <p className="text-white text-right mt-4  text-md md:text-2xl" dir="rtl">
            نوفر لك الأدوات التي تحتاجها لبدأ الدراسة!         </p>

          <div className="text-right mt-6" dir="rtl">
            <a href="/signup">
              <button
                className="inline-block bg-blue-800 w-40 text-white py-2 px-6 rounded-full text-lg">
                ابدأ الآن 🡐
              </button>
            </a>
          </div>

          <div className="mt-10 md:gap-30 w-full flex  text-white  pb-8" dir="rtl">
            <div className=''>
              <span className="block md:text-5xl font-bold pb-5">+150</span>
              <span className='md:-ml-10 md:whitespace-nowrap'>تلميذ مسجل في الموقع</span>
            </div>
            <div>
              <span className="block md:text-5xl font-bold pb-5">+250</span>
              <span className='md:-ml-10 md:whitespace-nowrap'>فيديو في جميع المواد</span>
            </div>
            <div>
              <span className="block md:text-5xl font-bold pb-5">85%</span>
              <span className='md:-ml-10 md:whitespace-nowrap'> متوسط ​​تميز التلاميذ</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}