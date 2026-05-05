import React from "react";
import { useState, useEffect } from "react"
import { Link } from "react-router-dom";
import vid from '../assets/Capture d’écran 2025-08-09 195434.png'
import meeting from '../assets/5abcf77024978c219bf2223fc9e32ec5fae8375f.png'
import cellule from '../assets/ba2433b9c6297c659e72c59ade41a78cf3c98b5f (1).jpg'
import mutatuion from '../assets/62924b8e4100944699697bf8defc7ae7e68f0705.jpg'
import prim from '../assets/5fe19207acb6f59f146d030ad6d525302e0a1e87.jpg'
import replication from '../assets/a32b1c01ad8fbe3f132bc7fa1f768cd0aa6fcb55.jpg'
import prim1 from '../assets/372a37950cab333a3e3a0bd9671b678e11afbc21.jpg'
import sec from '../assets/903f4e39fef87a0ab11204c06686c281a5a640ff.jpg'
import { FaArrowLeft } from "react-icons/fa";
import { FaStar } from "react-icons/fa";
import BookStore from './BookStore';
import student1 from '../assets/ae6f49fb91ae23c4ef78008f611e46b1809f96cb.jpg'
import student2 from '../assets/b7b7ef2932333226d83a47ed1980df5dee3307a2.jpg'
import student3 from '../assets/7387b7dcf28ceee98de932e589f708f04377864f.jpg'

const HomeContent = () => {
  const latestMeeting = {
    title: "نتائج ملموسة في وقت قصير",
    description:
      "من خلال متابعة المحتوى التفاعلي والاختبارات الأسبوعية، استطاع العديد من طلابنا رفع مستواهم الدراسي بشكل ملحوظ خلال أسابيع قليلة فقط. نشاركك هنا نماذج حقيقية من تطور نتائجهم.",
    tag: "NEWS",
    image: "https://images.unsplash.com/photo-1587613755375-4d1b7ac5d5b4", // Replace with your meeting image
  };

  const latestContent = [
  {
   
    title: "من الضعف إلى التميز",
    description: "اكتشف كيف ساعدت منصتنا تلاميذ كانوا يعانون من ضعف في بعض المواد على تحقيق قفزات نوعية في الأداء، فقط من خلال الالتزام اليومي بالدروس.",
    image: cellule,
  },
  {
  
    title: "قبل وبعد: الفرق واضح",
    description: "في هذه الصفحة، نقدم لك مقتطفات حقيقية من محتوى المنصة، بالإضافة إلى مقارنات بين أداء الطلاب قبل وبعد استخدام أدواتنا التعليمية الذكية.",
    image: replication,
  },
  {
    
    title: "قصص نجاح ملهمة",
    description: "من خلال قصص النجاح التي نعرضها، سترى كيف أن التعلم المنظم والمحتوى المصمم بعناية يمكنه إحداث فرق حقيقي في تحصيل الطلاب واستعدادهم.",
    image: mutatuion,
  },

];
const students = [
    {
      name: "Sara",
      image: student1,
      review:
        "غيّر هذا الكتاب أسلوب دراستي تماماً. شروحاته واضحة جداً، وأسئلة التدريب ساعدتني على تعزيز ثقتي بنفسي قبل الامتحانات.",
      stars: 5,
      reviews: 12,
    },
    {
      name: "Omar",
      image: student2,
      review:
        "المنصة رائعة جدًا وساعدتني على تنظيم وقتي وتحقيق نتائج ممتازة.",
      stars: 5,
      reviews: 8,
    },
    {
      name: "Layla",
      image: student3,
      review:
        "طريقة الشرح سلسة وممتعة، والمحتوى شامل لكل ما أحتاجه.",
      stars: 4,
      reviews: 15,
    },
  ];

  const [currentIndex, setCurrentIndex] = useState(0);
const [fade, setFade] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      // Start fading out
      setFade(false);

      // After fade out duration, change image and fade in
      setTimeout(() => {
        setCurrentIndex((prev) => (prev + 1) % students.length);
        setFade(true);
      }, 500); // match this to your transition duration (500ms)
    }, 2000);

    return () => clearInterval(interval);
  }, [students.length]);


  return (

    <div>
       <h2 className="text-4xl font-bold pt-20 text-center mb-4 text-black">
        المستوى الدراسي   
           </h2>

<div className="flex pt-20  flex-row gap-10 lg:gap-20 overflow-x-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100 pb-4 pl-4">
  <Link to="/education/primary" className="block inline-block">
    <div className=" relative group hover:scale-110 transition-transform duration-300 cursor-pointer rounded-3xl overflow-hidden md:h-50 md:w-50 lg:h-80 lg:w-90 h-50 w-50 lg:ml-30">
      <img src={prim} alt="" className="md:h-full md:w-full object-cover rounded-2xl" />
      <div className="absolute inset-0 bg-black opacity-0 group-hover:opacity-50 transition-opacity duration-300 rounded-2xl"></div>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-white text-4xl font-bold lg:opacity-0 lg:group-hover:opacity-100 transition-opacity duration-300">
          إبتدائي
        </span>
      </div>
    </div>
  </Link>

  <Link to="/education/middle" className="block inline-block">
    <div className="relative group hover:scale-110 transition-transform duration-300 cursor-pointer rounded-3xl overflow-hidden md:h-50 md:w-50 lg:h-80 lg:w-90 h-50 w-50">
      <img src={prim1} alt="" className="h-full w-full object-cover rounded-2xl" />
      <div className="absolute inset-0 bg-black opacity-0 group-hover:opacity-50 transition-opacity duration-300 rounded-2xl"></div>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-white text-4xl font-bold lg:opacity-0 lg:group-hover:opacity-100 transition-opacity duration-300">
          الإعدادي
        </span>
      </div>
    </div>
  </Link>

  <Link to="/education/secondary" className="block inline-block">
    <div className="relative group hover:scale-110 transition-transform duration-300 cursor-pointer rounded-3xl overflow-hidden md:h-50 md:w-50 lg:h-80 lg:w-90 h-50 w-50">
      <img src={sec} alt="" className="h-full w-full object-cover rounded-2xl" />
      <div className="absolute inset-0 bg-black opacity-0 group-hover:opacity-50 transition-opacity duration-300 rounded-2xl"></div>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-white text-4xl font-bold lg:opacity-0 lg:group-hover:opacity-100 transition-opacity duration-300">
          ثانوي
        </span>
      </div>
    </div>
  </Link>
</div>



<BookStore />





<div>
  <h2 className="text-4xl font-bold text-center mb-9 py-12">ماهي منصتنا ؟</h2>
  <div className=" relative group  transition-transform duration-300 cursor-pointer rounded-3xl overflow-hidden ">
  <img src={vid} alt=""  className="lg:h-120 lg:w-350 mx-2 h-40 w-90 md:mx-50 lg:mx-25 rounded-3xl"/>
   <div className="absolute inset-0 bg-black mx-25 lg:h-120 w-350 opacity-0 group-hover:opacity-50 transition-opacity duration-300 rounded-2xl"></div>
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
</div>



    <div className="max-w-7xl lg:pt-40 mx-auto px-4 py-12">
      <h2 className="text-4xl font-bold text-center mb-4 text-black">
        مقتطفات من المحتوى
      </h2>
      <p className="text-center text-gray-500 mb-10">
        شاهد التطورات التي حدثت لتلاميذ من خلال منصتنا 
      </p>

      <div className="grid lg:mt-30 grid-cols-1 lg:grid-cols-2 gap-30">
          <div className="overflow-hidden absol rounded-xl">
            <img
              src={meeting}
              alt="Meeting"
              className="w-full h-72 object-cover transition-transform duration-300 hover:scale-110"
            />
          </div>
          <div className="mt-4 text-right">
            
            <h3 className="text-2xl font-bold mb-10 mt-10">{latestMeeting.title}</h3>
            <p className="text-md text-gray-600">{latestMeeting.description}</p>
          </div>

        <div className="space-y-8">
          {latestContent.map((course, idx) => (
            <Link
              key={idx}
              to={`/course/${encodeURIComponent(course.title)}`}
              className="block"
            >
              <div className="flex flex-row items-start gap-6">
                <div className="overflow-hidden rounded-xl md:w-70 md:h-50 w-32 h-32 ">
                  <img
                    src={course.image}
                    alt={course.title}
                    className="w-full h-full object-cover hover:scale-110 transition-transform duration-300 "
                  />
                </div>
                <div className="flex-1 text-right">
                  <h4 className="font-bold text-xl mb-10">{course.title}</h4>
                  <p className="text-md text-gray-600 not-md:hidden">{course.description}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>



    <section className="bg-white pt-20 md:pt-30 lg:pt-40 py-8 md:py-12 lg:py-16 px-4 md:px-8 lg:px-16 flex flex-col lg:flex-row items-center gap-8 md:gap-16 lg:gap-30">
  <div className="lg:w-1/2 -translate-y-0 md:-translate-y-30 lg:-translate-y-60 text-right">
    <div className="flex items-center flex-row-reverse mb-2">
      <div className="w-10 md:w-12 lg:w-16 h-[2px] bg-black ml-2 md:ml-3 lg:ml-4"></div>
      <p className="text-black text-base md:text-lg lg:text-xl">شهادات تلاميذنا</p>
    </div>
    
    <h2 className="text-3xl md:text-4xl lg:text-6xl mt-4 md:mt-6 lg:mt-10 font-bold mb-4 md:mb-6 lg:mb-10">ماذا يقولون؟</h2>
    
    <p className="text-gray-600 text-base md:text-xl lg:text-2xl mb-2 md:mb-3 lg:mb-4 leading-relaxed">
      حصلت منصتنا على أكثر من 50 ألف تقييم إيجابي من مستخدمينا حول العالم.
      <br className="hidden md:block" />
      لقد تلقى بعض الطلاب والمعلمين مساعدة كبيرة من منصتنا.
    </p>
    
    <p className="text-gray-800 text-base md:text-xl lg:text-2xl mb-4 md:mb-6 lg:mb-8">
      هل أنت كذلك؟ من فضلك أعطني تقييمك
    </p>

    <div className="flex flex-col md:flex-row gap-2 md:gap-3 lg:gap-4">
      <button className="gap-2 not-md:hidden border h-12 md:h-16 lg:h-20 w-12 md:w-16 lg:w-20 border-yellow-400 text-yellow-500 px-2 md:px-4 lg:px-6 py-1 md:py-2 rounded-full flex items-center justify-center text-base md:text-lg lg:text-xl translate-x-0 md:translate-x-20 lg:translate-x-40 hover:bg-yellow-50 transition">
        <FaArrowLeft className="text-yellow-500" />
      </button>
      <button className="gap-2 border h-12 md:h-16 lg:h-20 w-full md:w-40 lg:w-100 border-yellow-400 text-yellow-500 px-4 md:px-6 py-1 md:py-2 rounded-full flex items-center justify-center text-base md:text-lg lg:text-xl translate-x-0 md:translate-x-20 lg:translate-x-40 hover:bg-yellow-50 transition">
        اكتب تقييمك
      </button>
    </div>
  </div>

  <div className="lg:w-1/2 flex flex-col items-center mt-8 md:mt-12 lg:mt-0">
    <div className="relative rounded-xl md:rounded-2xl overflow-hidden -translate-x-0 md:-translate-x-10 lg:-translate-x-20 shadow-lg w-full md:w-100 lg:w-125 h-100 md:h-150 lg:h-175">
      <img
        key={students[currentIndex].image} 
        src={students[currentIndex].image}
        className={`w-full h-full object-cover transition-opacity duration-500 ease-in-out 
          ${fade ? 'opacity-100' : 'opacity-0'}`}
      />
    </div>

    <div className="bg-white not-md:h-50 h-auto shadow-md md:shadow-lg rounded-lg md:rounded-xl -translate-y-10 md:-translate-y-20 lg:-translate-y-40 p-3 md:p-4 w-full md:w-120 lg:w-150 md:h-60 lg:h-70 relative text-right">
      <div className="absolute left-0 top-0 h-full w-2 md:w-3 bg-red-500 rounded-l-lg md:rounded-l-xl"></div>

      <p className="text-gray-700 text-base md:text-lg lg:text-xl leading-relaxed pr-3 md:pr-4">
        {students[currentIndex].review}
      </p>

      <div className="absolute bottom-2 md:bottom-4 right-2 md:right-4 flex flex-col items-end">
        <span className="font-semibold text-lg md:text-xl lg:text-2xl -translate-x-0 md:-translate-x-60 lg:-translate-x-120 text-gray-800">
          {students[currentIndex].name}
        </span>
        <div className="flex n items-center gap-1 text-yellow-400">
          {[...Array(students[currentIndex].stars)].map((_, i) => (
            <FaStar key={i} size={14} className="text-sm  md:text-base" />
          ))}
        </div>
        <p className="text-base md:text-lg lg:text-xl leading-5 md:leading-6 lg:leading-20 text-gray-500">
          {students[currentIndex].reviews} reviews
        </p>
      </div>
    </div>
  </div>
</section>
    </div>
  );
};

export default HomeContent;
