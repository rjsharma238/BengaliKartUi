import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, ShoppingBag, Star } from 'lucide-react';
import { useProducts } from '../../../context/ProductContext';

const fallbackGradients = [
  'from-pink-400 to-red-500',
  'from-blue-400 to-purple-500',
  'from-green-400 to-teal-500',
  'from-purple-400 to-pink-500',
  'from-orange-400 to-red-500',
  'from-yellow-400 to-orange-500',
  'from-indigo-400 to-blue-500',
  'from-cyan-400 to-blue-500',
];

const CategorySlider = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const { categories, fetchCategories } = useProducts(); // Use categories from context

  useEffect(() => {
    fetchCategories(); // Fetch categories when component mounts
  }, [fetchCategories]);

  // Auto-play functionality
  React.useEffect(() => {
    if (!isAutoPlaying) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % Math.ceil(categories.length / 4));
    }, 3000);

    return () => clearInterval(interval);
  }, [isAutoPlaying]);

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % Math.ceil(categories.length / 4));
    setIsAutoPlaying(false);
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => prev === 0 ? Math.ceil(categories.length / 4) - 1 : prev - 1);
    setIsAutoPlaying(false);
  };

  const getVisibleCategories = () => {
    const startIndex = currentIndex * 4;
    return categories.slice(startIndex, startIndex + 4);
  };

  return (
    <div className="relative">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h3 className="text-2xl lg:text-3xl font-black text-gray-900 dark:text-white mb-2">
            Browse Categories
          </h3>
          <p className="text-gray-600 dark:text-gray-400 font-medium">
            Discover products across all categories
          </p>
        </div>

        {/* Navigation Controls */}
        <div className="flex items-center space-x-2">
          <button
            onClick={prevSlide}
            className="group p-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl hover:bg-purple-50 dark:hover:bg-purple-900/20 hover:border-purple-300 dark:hover:border-purple-700 transition-all duration-300 shadow-lg hover:shadow-xl"
          >
            <ArrowLeft className="h-5 w-5 text-gray-600 dark:text-gray-400 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors duration-300" />
          </button>
          <button
            onClick={nextSlide}
            className="group p-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl hover:bg-purple-50 dark:hover:bg-purple-900/20 hover:border-purple-300 dark:hover:border-purple-700 transition-all duration-300 shadow-lg hover:shadow-xl"
          >
            <ArrowRight className="h-5 w-5 text-gray-600 dark:text-gray-400 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors duration-300" />
          </button>
        </div>
      </div>

      {/* Categories Grid - Circular cards with golden outline like reference */}
      <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-6">
        {getVisibleCategories().map((category) => (
          <div key={category.id} className="group text-center cursor-pointer">
            <div className="mx-auto mb-3 w-28 h-28 sm:w-32 sm:h-32 rounded-full overflow-hidden bg-white flex items-center justify-center
                            border-[3px] border-amber-300 ring-2 ring-amber-200 transition-transform duration-300 group-hover:scale-105">
              {category.image ? (
                <img
                  src={category.image}
                  alt={category.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-amber-500 font-bold">
                  {category.name?.[0] || 'C'}
                </div>
              )}
            </div>
            <div className="text-sm sm:text-base font-extrabold tracking-wide text-gray-800 dark:text-white">
              {String(category.name || '').toUpperCase()}
            </div>
          </div>
        ))}
      </div>

      {/* Pagination Dots */}
      <div className="flex justify-center items-center space-x-2 mt-8">
        {Array.from({ length: Math.ceil((categories.length || 0) / 4) }).map((_, index) => (
          <button
            key={index}
            onClick={() => {
              setCurrentIndex(index);
              setIsAutoPlaying(false);
            }}
            className={`w-3 h-3 rounded-full transition-all duration-300 ${index === currentIndex
              ? 'bg-gradient-to-r from-purple-500 to-pink-500 w-8'
              : 'bg-gray-300 dark:bg-gray-600 hover:bg-gray-400 dark:hover:bg-gray-500'
              }`}
          />
        ))}
      </div>

      {/* View All Categories Button */}
      <div className="text-center mt-8">
        <button className="group relative px-8 py-4 bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 hover:from-purple-700 hover:via-pink-700 hover:to-blue-700 text-white rounded-2xl font-bold text-lg transition-all duration-300 active:scale-95 shadow-xl hover:shadow-2xl overflow-hidden">
          <span className="relative z-10 flex items-center space-x-2">
            <ShoppingBag className="h-5 w-5" />
            <span>View All Categories</span>
            <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform duration-300" />
          </span>
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
        </button>
      </div>
    </div>
  );
};

export default CategorySlider;
