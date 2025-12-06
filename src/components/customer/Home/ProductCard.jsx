import React, { useState } from 'react';
import { Heart, ShoppingCart, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../../../context/CartContext';

const ProductCard = ({ product, offerMode }) => {
    const { name, thumbnail, price, originalPrice, rating, reviews, isNew } = product;
    const discount = originalPrice ? Math.round(((originalPrice - price) / originalPrice) * 100) : 0;
    const positiveDiscount = originalPrice && originalPrice > price && discount > 0;

    const { addToCart } = useCart();
    const [showCartCta, setShowCartCta] = useState(false);

    const handleAddToCart = () => {
        // Normalize id for cart
        addToCart({ ...product, id: product.id || product._id });
        setShowCartCta(true); // keep persistent until navigation
    };

    return (
        <div className="group relative bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300">
            <div className="relative">
                {/* Product Image */}
                <Link to={`/product/${product.id || product._id}`} className="block">
                    <img
                        src={thumbnail}
                        alt={name}
                        className="w-full h-56 object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                </Link>

                {/* Badges */}
                <div className="absolute top-4 left-4 flex flex-col gap-2">
                    {offerMode && positiveDiscount && (
                        <span className="bg-red-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                            {discount}% OFF
                        </span>
                    )}
                    {isNew && !offerMode && (
                        <span className="bg-green-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                            NEW
                        </span>
                    )}
                </div>

                {/* Wishlist Button */}
                <button className="absolute top-4 right-4 bg-white p-2 rounded-full shadow-md text-gray-500 hover:text-red-500 hover:bg-red-50 transition-colors duration-200">
                    <Heart className="h-5 w-5" />
                </button>
            </div>

            {/* Product Info */}
            <div className="p-4">
                <h3 className="text-base font-bold text-gray-800 truncate mb-2">
                    <Link to={`/product/${product.id || product._id}`}>{name}</Link>
                </h3>

                {/* Rating */}
                <div className="flex items-center mb-3">
                    <div className="flex items-center">
                        <Star className="h-4 w-4 text-yellow-400 fill-current" />
                        <span className="text-sm font-bold text-gray-700 ml-1">{rating}</span>
                    </div>
                    <span className="text-xs text-gray-500 ml-2">({reviews} reviews)</span>
                </div>

                {/* Price */}
                <div className="flex items-baseline justify-between mb-4">
                    <div className="flex items-baseline gap-2">
                        <span className="text-xl font-black text-gray-900">₹{price}</span>
                        {originalPrice && (
                            <span className="text-sm text-gray-500 line-through">₹{originalPrice}</span>
                        )}
                    </div>
                </div>

                {/* Add to Cart Button */}
                <div className="w-full">
                    <div className="flex items-center justify-between gap-2">
                        <button
                            onClick={handleAddToCart}
                            className="flex-1 flex items-center justify-center py-3 px-4 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition-colors duration-300 shadow-md hover:shadow-lg"
                        >
                            <ShoppingCart className="h-5 w-5 mr-2" />
                            Add to Cart
                        </button>
                        {showCartCta && (
                            <Link
                                to="/cart"
                                className="inline-flex items-center bg-green-100 text-green-700 hover:bg-green-200 px-3 py-2 rounded-md text-xs font-semibold transition whitespace-nowrap"
                                title="View Cart"
                            >
                                View Cart
                            </Link>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductCard;