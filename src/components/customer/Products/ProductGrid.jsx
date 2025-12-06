import React from "react";
import ProductCard from "./ProductCard";

const ProductGrid = ({ products, isLoading = false }) => {
  if (isLoading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2 px-1">
        {[...Array(10)].map((_, index) => (
          <div
            key={index}
            className="bg-white rounded-md border border-gray-200 overflow-hidden animate-pulse"
          >
            <div className="w-full h-40 bg-gray-200"></div>
            <div className="p-2 space-y-2">
              <div className="h-3 bg-gray-200 rounded"></div>
              <div className="h-3 bg-gray-200 rounded w-2/3"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!products || products.length === 0) {
    return (
      <div className="py-10">
        <div className="max-w-xl mx-auto bg-white border border-gray-200 rounded-2xl shadow-sm p-6 text-center">
          <div className="mx-auto mb-4 h-24 w-24 rounded-full bg-gray-100 flex items-center justify-center">
            <svg width="42" height="42" viewBox="0 0 24 24" className="text-gray-400" fill="currentColor">
              <path d="M7 18c-1.657 0-3-1.343-3-3V8h2v7a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V8h2v7c0 1.657-1.343 3-3 3H7Zm3-10V6h4v2h-4Zm8-4h-3.586l-.707-.707A.996.996 0 0 0 12.586 3h-1.172c-.265 0-.52.105-.707.293L10 4H7C5.343 4 4 5.343 4 7v1h16V7c0-1.657-1.343-3-3-3Z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-900">No products found</h3>
          <p className="text-sm text-gray-600 mt-1">
            We couldn't find any items matching your filters. Try clearing filters or explore categories.
          </p>
          <div className="mt-4 flex items-center justify-center gap-3">
            <a
              href="/categories"
              className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold"
            >
              Explore Categories
            </a>
            <a
              href="/"
              className="inline-flex items-center justify-center px-4 py-2 rounded-lg border border-gray-300 text-gray-800 text-sm font-semibold hover:bg-gray-50"
            >
              Go to Home
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-2 px-1">
      {products.map((product) => (
        <ProductCard key={product.id || product._id} product={product} />
      ))}
    </div>
  );
};

export default ProductGrid;