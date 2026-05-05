import { useParams, Link } from "react-router-dom";
import { useCategory } from '../contexts/CategoryContext';
import { useEffect, useState } from 'react';
import prim5 from '../assets/5eAnnee_b.png';
import prim6 from '../assets/6eAnnee_b.png';
import midd7 from '../assets/pexels-padrinan-2249535.jpg';
import midd8 from '../assets/pexels-padrinan-2249536.jpg';
import midd9 from '../assets/pexels-padrinan-2249537.jpg';
import sec1 from '../assets/pexels-padrinan-1061142.jpg';
import sec2 from '../assets/pexels-padrinan-1061141.jpg';
import sec3 from '../assets/pexels-padrinan-1061140.jpg';
import sec4 from '../assets/pexels-padrinan-1061139.jpg';

export default function EducationLevel() {
  const { level } = useParams();
  const { topCategories, loading, error } = useCategory();
  const [levelCategories, setLevelCategories] = useState([]);

  useEffect(() => {
    if (topCategories.length > 0) {
      const levelMappings = {
        'primary': ['ابتدائي', 'primary', '5', '6'],
        'middle': ['أساسي', 'middle', '7', '8', '9'],
        'secondary': ['ثانوي', 'secondary', '1', '2', '3', '4']
      };

      const categories = topCategories.filter(cat => {
        const keywords = levelMappings[level] || [];
        return keywords.some(keyword => 
          cat.name.toLowerCase().includes(keyword.toLowerCase())
        );
      });

      setLevelCategories(categories);
    }
  }, [topCategories, level]);

  const getDefaultImage = (level, index) => {
    const images = {
      primary: [prim5, prim6],
      middle: [midd7, midd8, midd9],
      secondary: [sec1, sec2, sec3, sec4]
    };
    return images[level]?.[index] || images[level]?.[0];
  };

  const content = {
    primary: {
      title: "المستوى الابتدائي",
      layout: (squares) => (
        <div className="flex overflow-x-auto gap-4 px-4 py-2 scrollbar-hide">
          {squares.map(({ img, link, name }, i) => (
            <Link
              key={i}
              to={link}
              className="flex-shrink-0 w-40 md:w-60 lg:w-80 aspect-square rounded-4xl overflow-hidden shadow-lg hover:scale-105 transition-transform"
            >
              <img src={img} alt={name} className="w-full h-full object-cover" />
            </Link>
          ))}
        </div>
      ),
    },
    middle: {
      title: "المستوى الإعدادي",
      layout: (squares) => (
        <div className="flex overflow-x-auto gap-4 px-4 py-2 scrollbar-hide">
          {squares.map(({ img, link, name }, i) => (
            <Link
              key={i}
              to={link}
              className="flex-shrink-0 w-40 md:w-60 lg:w-80 aspect-square rounded-4xl overflow-hidden shadow-md hover:scale-105 transition-transform"
            >
              <img src={img} alt={name} className="w-full h-full object-cover" />
            </Link>
          ))}
        </div>
      ),
    },
    secondary: {
      title: "المستوى الثانوي",
      layout: (squares) => (
        <div className="flex overflow-x-auto gap-4 px-4 py-2 scrollbar-hide">
          {squares.map(({ img, link, name }, i) => (
            <Link
              key={i}
              to={link}
              className="flex-shrink-0 w-40 md:w-60 lg:w-80 aspect-square rounded-4xl overflow-hidden shadow-md hover:scale-105 transition-transform"
            >
              <img src={img} alt={name} className="w-full h-full object-cover" />
            </Link>
          ))}
        </div>
      ),
    },
  };

  if (loading) {
    return (
      <div className="p-10">
        <div className="text-center">جاري تحميل المستويات...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-10">
        <div className="text-center text-red-500">خطأ في تحميل المستويات</div>
      </div>
    );
  }

  const data = content[level] || { title: "غير موجود", layout: () => null };

  let squares = [];
  if (levelCategories.length > 0) {
    squares = levelCategories.map((category, index) => ({
      img: category.image || getDefaultImage(level, index),
      link: `/books/category/${category._id}`,
      name: category.name
    }));
  } else {
    const fallbackSquares = {
      primary: [
        { img: prim5, link: "/books/primary/5", name: "سنة خامسة ابتدائي" },
        { img: prim6, link: "/books/primary/6", name: "سنة سادسة ابتدائي" },
      ],
      middle: [
        { img: midd7, link: "/books/middle/7", name: "سنة سابعة أساسي" },
        { img: midd8, link: "/books/middle/8", name: "سنة ثامنة أساسي" },
        { img: midd9, link: "/books/middle/9", name: "سنة تاسعة أساسي" },
      ],
      secondary: [
        { img: sec1, link: "/books/secondary/1", name: "سنة أولى ثانوي" },
        { img: sec2, link: "/books/secondary/2", name: "سنة ثانية ثانوي" },
        { img: sec3, link: "/books/secondary/3", name: "سنة ثالثة ثانوي" },
        { img: sec4, link: "/books/secondary/4", name: "بكالوريا" },
      ],
    };
    squares = fallbackSquares[level] || [];
  }

  return (
    <div className="p-10 pt-20">
      <h1 className="text-4xl mt-10 font-bold text-center mb-10">{data.title}</h1>
      {data.layout(squares)}
    </div>
  );
}
