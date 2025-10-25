import React, { useState, useEffect } from 'react';
import MainLayout from '../layouts/MainLayout';
import CafeTableList from '../features/cafeTables/components/CafeTableList';

const images = [
  "https://katinat.vn/wp-content/uploads/2025/06/Banner-Website-2560x948_1.jpg",
  "https://katinat.vn/wp-content/uploads/2025/03/KAT_WEBSITE-BANNER.jpg",
  "https://katinat.vn/wp-content/uploads/2025/06/KAT-TINH-NANG-MOI-DON-NHOM-Website-Landing-Banner-copy.jpg"
];

const HomePage: React.FC = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % images.length);
    }, 2000); // đổi ảnh mỗi 2 giây
    return () => clearInterval(interval);
  }, []);

  return (
    <MainLayout>
      <div className="text-center">

        {/* Slideshow */}
        <div className="relative w-full h-[400px] overflow-hidden rounded-lg shadow-lg">
          {images.map((src, index) => (
            <img
              key={index}
              src={src}
              alt={`Banner ${index + 1}`}
              className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${
                index === currentIndex ? 'opacity-100' : 'opacity-0'
              }`}
            />
          ))}
        </div>
      </div>

      <p className="py-6 text-3xl font-bold">Book table for you</p>
      <CafeTableList />
    </MainLayout>
  );
};

export default HomePage;