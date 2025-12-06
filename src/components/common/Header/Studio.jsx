import React, { useState, useEffect } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Pagination, Mousewheel } from 'swiper/modules';
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, MessageCircle } from 'lucide-react';
import { useProducts } from '../../context/ProductContext';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { resolveImageUrl } from '../../../utils/helpers';
import LoadingSpinner from '../../components/common/LoadingSpinner';

import 'swiper/css';
import 'swiper/css/pagination';

const ProductReel = ({ product }) => {
    const { addToCart } = useCart();
    const { isInWishlist, addToWishlist, removeFromWishlist } = useWishlist();
    const isWishlisted = isInWishlist(product.id || product._id);

    const handleAddToCart = (e) => {
        e.stopPropagation();
        addToCart(product);
    };

    const toggleWishlist = (e) => {
        e.stopPropagation();
        isWishlisted ? removeFromWishlist(product.id || product._id) : addToWishlist(product);
    };

    return (
        <div className="relative h-full w-full bg-black">
            <Swiper
                modules={[Pagination]}
                pagination={{ clickable: true }}
                className="h-full w-full"
            >
                {product.images.map((image, index) => (
                    <SwiperSlide key={index}>
                        <img src={resolveImageUrl(image)} alt={product.name} className="h-full w-full object-contain" />
                    </SwiperSlide>
                ))}
            </Swiper>

            {/* Overlay with Product Info and Actions */}
            <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/70 to-transparent">
                <div className="flex justify-between items-end">
                    {/* Left Side: Product Details */}
                    <div className="text-white">
                        <h3 className="font-bold text-lg">{product.name}</h3>
                        <p className="text-sm opacity-80 line-clamp-2">{product.description}</p>
                        <div className="flex items-center gap-2 mt-2">
                            <span className="font-black text-xl">₹{product.price.toLocaleString()}</span>
                            {product.originalPrice && (
                                <span className="text-sm line-through opacity-70">₹{product.originalPrice.toLocaleString()}</span>
                            )}
                        </div>
                    </div>

                    {/* Right Side: Action Buttons */}
                    <div className="flex flex-col items-center gap-4 text-white">
                        <button onClick={toggleWishlist} className="flex flex-col items-center">
                            <Heart className={`h-7 w-7 ${isWishlisted ? 'text-red-500 fill-current' : ''}`} />
                            <span className="text-xs">Wishlist</span>
                        </button>
                        <button onClick={handleAddToCart} className="flex flex-col items-center">
                            <ShoppingCart className="h-7 w-7" />
                            <span className="text-xs">Add to Cart</span>
                        </button>
                        <Link to={`/product/${product.id || product._id}`} className="flex flex-col items-center">
                            <MessageCircle className="h-7 w-7" />
                            <span className="text-xs">{product.reviewCount || 0}</span>
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

const StudioPage = () => {
    const { products, loading, fetchProducts } = useProducts();

    useEffect(() => {
        // Fetch a list of products to display in the reels
        fetchProducts({ limit: 20 }); // Fetch 20 products for the studio
    }, [fetchProducts]);

    if (loading && products.length === 0) {
        return (
            <div className="h-screen w-screen flex items-center justify-center bg-black">
                <LoadingSpinner />
            </div>
        );
    }

    return (
        <div className="h-screen w-screen bg-black">
            <Swiper
                direction={'vertical'}
                modules={[Mousewheel]}
                mousewheel={true}
                className="h-full w-full"
            >
                {products.map((product) => (
                    <SwiperSlide key={product.id || product._id}>
                        <ProductReel product={product} />
                    </SwiperSlide>
                ))}
            </Swiper>
        </div>
    );
};

export default StudioPage;