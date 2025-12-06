import React, { useState, useEffect } from 'react';
import HeroBanner from '../../components/customer/Home/HeroBanner';
import ProductSection from '../../components/customer/Home/ProductSection';
import CouponCard from '../customer/CouponCard';
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import Categories from './Categories';
import { API_BASE_URL } from '../../utils/constants';
import { Link } from 'react-router-dom';
import { Clipboard, Check } from "lucide-react";

const categoryNames = [
  { key: 'tshirtCategoryId', name: 'T-shirts', label: 'T-shirt' },
  { key: 'tshirtComboId', name: 'T-shirt Combo', label: 'T-shirt Combo' },
  { key: 'bengaliTshirtId', name: 'Bengali T-shirt', label: 'Bengali T-shirt' },
  { key: 'menTshirtId', name: 'Men T-shirt', label: 'Men T-shirt' },
  { key: 'womenTshirtId', name: 'Women T-shirt', label: 'Women T-shirt' },
  { key: 'coupleTshirtId', name: 'Couple T-shirt', label: 'Couple T-shirt' },
  { key: 'viralTshirtId', name: 'Viral T-shirt', label: 'Viral T-shirt' },
  { key: 'categoryNewArrivalId', name: 'Hot Items', label: 'Hot Items' },
  { key: 'sunglassesCategoryId', name: 'Sunglasses', label: 'Sun Glasses' },
  { key: 'giftItemsId', name: 'Gift Items', label: 'Gift Items' },
  { key: 'homeDecoreId', name: 'Home Decore', label: 'Home Decore' },
];

const Home = () => {
  const [offers, setOffers] = useState([]);
  const [categoryIds, setCategoryIds] = useState({});
  const [categoryHasProducts, setCategoryHasProducts] = useState({});
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    const fetchOffers = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/offers?active_only=true`);
        const data = await res.json();
        if (res.ok) {
          setOffers(data.data || []);
        }
      } catch (error) {
        console.error("Failed to fetch offers:", error);
      }
    };
    fetchOffers();

    const fetchCategories = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/categories`);
        const data = await res.json();
        if (res.ok) {
          const categories = data.data || [];
          const ids = {};
          categoryNames.forEach(({ key, name }) => {
            const category = categories.find(cat => cat.name.toLowerCase() === name.toLowerCase());
            if (category) {
              ids[key] = category._id;
            }
          });
          setCategoryIds(ids);
        }
      } catch (error) {
        console.error("Failed to fetch categories for link:", error);
      }
    };
    fetchCategories();
  }, []);

  // Fetch product count for each category
  useEffect(() => {
    const fetchProductCounts = async () => {
      const hasProducts = {};
      await Promise.all(
        Object.entries(categoryIds).map(async ([key, id]) => {
          if (!id) return;
          try {
            const res = await fetch(`${API_BASE_URL}/products?category=${id}&limit=1`);
            const data = await res.json();
            if (res.ok && data.data && data.data.length > 0) {
              hasProducts[key] = true;
            }
          } catch (e) { }
        })
      );
      setCategoryHasProducts(hasProducts);
    };
    if (Object.keys(categoryIds).length > 0) {
      fetchProductCounts();
    }
  }, [categoryIds]);

  const handleCopy = (code) => {
    navigator.clipboard.writeText(code);
    setIsCopied(true);
    setTimeout(() => {
      setIsCopied(false);
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="bg-white dark:bg-gray-950">
        <div className="w-full px-0 py-0">
          {/* Hero Banner Section - full width, no borders/shadows */}
          <div className="">
            <HeroBanner />
          </div>

          <div className="flex justify-center px-2 my-5">
            <div className="relative flex max-w-xl w-full rounded-lg overflow-hidden items-stretch p-[2px] bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500" style={{
              boxShadow: `rgba(50, 50, 93, 0.25) 0px 30px 60px -12px inset,
                rgba(0, 0, 0, 0.3) 0px 18px 36px -18px inset`,
              borderRadius: "12px"
            }}>
              {/* Ticket cutouts */}
              <div className="absolute bg-white rounded-full w-5 h-5 top-1/2 left-[-10px] transform -translate-y-1/2 border border-gray-200"></div>
              <div className="absolute bg-white rounded-full w-5 h-5 top-1/2 right-[-10px] transform -translate-y-1/2 border border-gray-200"></div>

              {/* Left Section */}
              <div className="flex-1 px-6 py-4 bg-white flex flex-col justify-center rounded-l-lg">
                <h2 className="text-lg font-bold text-black text-left">GET 10% CASHBACK</h2>
                <p className="text-sm text-gray-700 mt-1 text-left">ON ALL ORDERS</p>
              </div>

              {/* Right Section (Coupon Code) */}
              <div className="bg-[#FFD232] px-4 py-4 flex flex-col items-center justify-center rounded-r-lg cursor-pointer" onClick={() => handleCopy("GETCASH10")}>
                <span className="text-xs font-medium">USE CODE</span>
                <span className="text-lg font-bold">GETCASH10</span>
                {/* <span className="text-xl mt-1">%</span> */}
              </div>
            </div>
          </div>

          {/* Category Slider Section
          <div className="mt-10 mb-10 px-4">
            <Categories />
          </div> */}

          {/* Product Sections */}
          <div className="space-y-6 px-2">
            {/* Your Products */}
            <div>
              <div className="rounded-2xl p-2 lg:p-6" style={{
                backgroundImage: "url(https://api.bengalikart.in/uploads/product-scroll-yellow--2--1751446846-1759141638405-261137698.webp)",
                backgroundRepeat: "no-repeat",
                backgroundSize: "cover",
                backgroundPosition: "center",
              }}>

                <div className="flex justify-between items-center   rounded-lg backdrop-blur-sm">
                  <h4 className="text-xl lg:text-2xl font-bold text-gray-900 " style={{ fontFamily: 'Montserrat, sans-serif' }}>
                    Your Products
                  </h4>
                  <Link to={`/my-orders`} className="text-sm font-semibold text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 whitespace-nowrap">
                    Explore All
                  </Link>
                </div>
                <ProductSection
                  // NOTE: For a true "Your Products" section, you would need user authentication
                  // and logic to fetch products based on their order history or preferences.
                  // As a placeholder, we can show newest products.
                  query={{ sortBy: "newest", page: 1, limit: 12 }}
                />
              </div>
            </div>

            {/* Render only categories that have products */}
            {categoryNames.map(({ key, label }) =>
              categoryIds[key] && categoryHasProducts[key] ? (
                <div key={key}>
                  <div className="rounded-2xl p-2 lg:p-6" style={{
                    backgroundImage: "url(https://api.bengalikart.in/uploads/product-scroll-yellow--2--1751446846-1759141638405-261137698.webp)",
                    backgroundRepeat: "no-repeat",
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                  }}>
                    <div className="flex justify-between items-center  rounded-lg backdrop-blur-sm">
                      <h4 className="text-xl lg:text-2xl font-bold text-gray-900 " style={{ fontFamily: 'Montserrat, sans-serif' }}>
                        {label}
                      </h4>
                      <Link to={`/category/${categoryIds[key]}`} className="text-sm font-semibold text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 whitespace-nowrap">
                        Explore All
                      </Link>
                    </div>
                    <ProductSection
                      query={{ category: categoryIds[key], page: 1, limit: 20 }}
                    />
                  </div>
                </div>
              ) : null
            )}

            {/* Offers Zone Section */}
            <div>
              <div
                className="w-full rounded-2xl p-6 lg:p-8 text-center"
                style={{
                  backgroundImage:
                    "url(https://images.bewakoof.com/web/bg-offers-zone.svg)",
                  backgroundRepeat: "no-repeat",
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                  borderRadius: "24px",
                }}
              >
                {/* Heading */}
                <h2 className="text-3xl lg:text-4xl font-extrabold text-gray-900 dark:text-white mb-6">
                  Offers Zone
                </h2>

                {/* Coupon Carousel */}
                <div className="mb-6">
                  <Swiper spaceBetween={10} slidesPerView={1.2} breakpoints={{ 640: { slidesPerView: 2.2 }, 1024: { slidesPerView: 3.2 } }}>
                    <SwiperSlide>
                      <CouponCard
                        title="BUY 3 @999"
                        subtitle="Get any 3 Classic Fit T-shirts for 999"
                        ctaText="Shop Now"
                        bgColor="#4FC3F7" // light blue like your screenshot
                      />
                    </SwiperSlide>

                    <SwiperSlide>
                      <CouponCard
                        title="BUY 2 @799"
                        subtitle="Get any 2 Polo T-shirts for 799"
                        ctaText="Shop Now"
                        bgColor="#B39DDB" // purple card
                      />
                    </SwiperSlide>
                  </Swiper>

                </div>
                {/* Features Section */}
                <div className="flex flex-col sm:flex-row items-center justify-center">
                  {/* Feature 1 */}
                  <div className="flex items-center gap-3">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="24"
                      height="24"
                      fill="none"
                      viewBox="0 0 26 24"
                    >
                      <g fill="#207BB4" opacity="0.8">
                        <path d="M17 6c0 4.32-4.68 9-9 9 4.32 0 9 4.32 9 9 0-4.68 4.32-9 9-9-4.68 0-9-4.68-9-9ZM6.5 0c0 2.16-2.34 4.5-4.5 4.5 2.16 0 4.5 2.16 4.5 4.5 0-2.34 2.16-4.5 4.5-4.5-2.34 0-4.5-2.34-4.5-4.5ZM3.5 15c0 1.68-1.82 3.5-3.5 3.5 1.68 0 3.5 1.68 3.5 3.5 0-1.82 1.68-3.5 3.5-3.5-1.82 0-3.5-1.82-3.5-3.5Z"></path>
                      </g>
                    </svg>

                    <span className="text-gray-800 font-medium text-sm sm:text-base">
                      + Free Delivery & Easy Returns
                    </span>

                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="24"
                      height="24"
                      fill="none"
                      viewBox="0 0 26 24"
                    >
                      <g fill="#207BB4" opacity="0.8">
                        <path d="M17 6c0 4.32-4.68 9-9 9 4.32 0 9 4.32 9 9 0-4.68 4.32-9 9-9-4.68 0-9-4.68-9-9ZM6.5 0c0 2.16-2.34 4.5-4.5 4.5 2.16 0 4.5 2.16 4.5 4.5 0-2.34 2.16-4.5 4.5-4.5-2.34 0-4.5-2.34-4.5-4.5ZM3.5 15c0 1.68-1.82 3.5-3.5 3.5 1.68 0 3.5 1.68 3.5 3.5 0-1.82 1.68-3.5 3.5-3.5-1.82 0-3.5-1.82-3.5-3.5Z"></path>
                      </g>
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            {/* Gift Items */}
            {categoryIds.giftItemsId && (
              <div>
                <div className="rounded-2xl p-2 lg:p-6" style={{
                  backgroundImage: "url(https://api.bengalikart.in/uploads/product-scroll-yellow--2--1751446846-1759141638405-261137698.webp)",
                  backgroundRepeat: "no-repeat",
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                }}>
                  <div className="flex justify-between items-center  rounded-lg backdrop-blur-sm">
                    <h4 className="text-xl lg:text-2xl font-bold text-gray-900 " style={{ fontFamily: 'Montserrat, sans-serif' }}>
                      Gift Items
                    </h4>
                    <Link to={`/category/${categoryIds.giftItemsId}`} className="text-sm font-semibold text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 whitespace-nowrap">
                      Explore All
                    </Link>
                  </div>
                  <ProductSection
                    query={{ category: categoryIds.giftItemsId, page: 1, limit: 20 }}
                  />
                </div>
              </div>
            )}

            {/* Home Decore */}
            {categoryIds.homeDecoreId && (
              <div>
                <div className="rounded-2xl p-2 lg:p-6" style={{
                  backgroundImage: "url(https://api.bengalikart.in/uploads/product-scroll-yellow--2--1751446846-1759141638405-261137698.webp)",
                  backgroundRepeat: "no-repeat",
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                }}>
                  <div className="flex justify-between items-center  rounded-lg backdrop-blur-sm">
                    <h4 className="text-xl lg:text-2xl font-bold text-gray-900 " style={{ fontFamily: 'Montserrat, sans-serif' }}>
                      Home Decore
                    </h4>
                    <Link to={`/category/${categoryIds.homeDecoreId}`} className="text-sm font-semibold text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 whitespace-nowrap">
                      Explore All
                    </Link>
                  </div>
                  <ProductSection
                    query={{ category: categoryIds.homeDecoreId, page: 1, limit: 20 }}
                  />
                </div>
              </div>
            )}

            <section className="mt-6 pb-6">
              <Categories label={"Shop by Collection"} />
            </section>

          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;