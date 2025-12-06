import React from 'react';
import { Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useWishlist } from '../../../context/WishlistContext';
import { resolveImageUrl } from '../../../utils/helpers';

const ProductCard = ({ product }) => {
  const { isInWishlist, addToWishlist, removeFromWishlist } = useWishlist();

  const id = product?.id || product?._id;
  const name = product?.name || 'Product';
  const price = Number(product?.price || 0);
  const originalPrice = product?.originalPrice != null ? Number(product.originalPrice) : undefined;
  const hasDiscount = originalPrice != null && originalPrice > price;
  const discountPct = hasDiscount
    ? Math.round(((originalPrice - price) / originalPrice) * 100)
    : 0;

  const primaryImage =
    (Array.isArray(product?.images) && product.images[0]) ||
    product?.thumbnail ||
    'https://via.placeholder.com/600x600.png?text=Product';

  const categoryName =
    typeof product?.category === 'object'
      ? product?.category?.name
      : product?.category || 'Category';

  const wishlisted = isInWishlist(id);
  const toggleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    wishlisted ? removeFromWishlist(id) : addToWishlist(product);
  };

  return (
    <Link
      to={`/product/${id}`}
      className="group bg-white dark:bg-gray-800 rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden border border-gray-200 dark:border-gray-700"
    >
      <div className="relative">
        <img
          src={resolveImageUrl(primaryImage)}
          alt={name}
          className="w-full h-[150px] object-contain group-hover:scale-105 transition-transform duration-300"
        />
        {hasDiscount && (
          <div className="absolute top-3 left-3 bg-green-500 text-white px-2 py-1 rounded-full text-xs font-medium">
            Trending
          </div>
        )}
        <button
          onClick={toggleWishlist}
          className="absolute top-3 right-3 w-8 h-8 bg-white dark:bg-gray-800 rounded-full flex items-center justify-center shadow-md opacity-0 group-hover:opacity-100 transition-opacity"
          title={wishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
          aria-label="Wishlist"
        >
          <Heart
            size={16}
            className={wishlisted ? 'text-red-500 fill-red-500' : 'text-gray-600 dark:text-gray-400'}
          />
        </button>
      </div>

      <div className="p-2">
        <div className="mb-2">
          <span className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">
            {categoryName}
          </span>
        </div>
        <h3 className="font-semibold text-gray-900 dark:text-white mb-1 group-hover:text-blue-600 transition-colors line-clamp-2">
          {name}
        </h3>
        {/* {product?.description && (
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-2 line-clamp-2">
            {product.description}
          </p>
        )} */}
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-gray-900 dark:text-white">₹{price}</span>
          {hasDiscount && (
            <>
              <span className="text-sm text-gray-500 line-through">₹{originalPrice}</span>
              <span className="text-xs text-green-600 font-medium">{discountPct}% off</span>
            </>
          )}
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;