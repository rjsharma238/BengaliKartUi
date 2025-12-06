import React from 'react';
import { Heart } from 'lucide-react';
import ProductCard from '../../components/customer/Products/ProductCard';
import { Link } from 'react-router-dom';
import { useWishlist } from '../../context/WishlistContext';

const WishlistPage = () => {
  const { items: wishlistItems } = useWishlist();

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="container mx-auto px-4 py-8 lg:py-12">
        <div className="max-w-6xl mx-auto">
          {/* Page Header */}
          <div className="mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-3xl lg:text-4xl font-black text-gray-900">My Wishlist</h1>
              <p className="text-base text-gray-600 mt-2">
                Your collection of saved items. Don't let them get away!
              </p>
            </div>
            <span className="font-bold text-gray-700 bg-gray-200 px-4 py-2 rounded-lg">
              {wishlistItems.length} Items
            </span>
          </div>

          {/* Wishlist Grid */}
          {wishlistItems.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {wishlistItems.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 bg-white rounded-2xl border border-gray-200">
              <Heart className="h-16 w-16 mx-auto text-gray-400" />
              <h2 className="mt-4 text-xl font-bold text-gray-800">Your Wishlist is Empty</h2>
              <p className="mt-2 text-gray-500">Looks like you haven't added anything to your wishlist yet.</p>
              <Link to="/" className="mt-6 inline-block bg-blue-600 text-white font-bold px-6 py-3 rounded-lg hover:bg-blue-700">
                Continue Shopping
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default WishlistPage;