import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination } from 'swiper/modules';
import 'swiper/css';
import { API_BASE_URL } from '../../../utils/constants';
import { resolveImageUrl } from '../../../utils/helpers';

const HeroBanner = () => {
  const [banners, setBanners] = useState([]);

  useEffect(() => {
    const fetchBanners = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/banners?active_only=true`);
        const data = await res.json();
        if (res.ok) setBanners(data.data || []);
      } catch (error) {
        console.error("Failed to fetch banners:", error);
      }
    };
    fetchBanners();
  }, []);

  return (
    <div className="relative w-full aspect-[16/9] overflow-hidden">
      <Swiper
        spaceBetween={0}
        slidesPerView={1}
        loop={true}
        autoplay={{ delay: 4000, disableOnInteraction: false }}
        pagination={{ clickable: true }}
        modules={[Autoplay, Pagination]}
        className="w-full h-full"
      >
        {banners.map((banner) => (
          <SwiperSlide key={banner._id}>
            <Link to={banner.link || '/'}>
              <img
                src={resolveImageUrl(banner.image)}
                alt={banner.title}
                className="w-full h-full object-contain bg-black"
                style={{ height: '100%' }}
              />
            </Link>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
};

export default HeroBanner;