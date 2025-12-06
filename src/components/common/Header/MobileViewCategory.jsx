import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { API_BASE_URL } from "../../../utils/constants";

import { resolveImageUrl } from "../../../utils/helpers";
const MobileViewCategory = ({ isOpen, onClose }) => {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    if (isOpen) {
      const fetchCategories = async () => {
        try {
          const res = await fetch(`${API_BASE_URL}/categories`);
          const data = await res.json();
          if (res.ok) {
            setCategories(data.data || []);
          }
        } catch (error) {
          console.error("Failed to fetch categories:", error);
        }
      };
      fetchCategories();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="md:hidden fixed inset-x-0 top-16 bottom-0 z-[9999] bg-white"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-b-lg shadow-lg p-4 mx-4 max-h-[80vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center mb-4 pb-2">
          <h3 className="text-lg font-semibold text-black">
            Shop by Category
          </h3>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-3 gap-3">
          {categories.map((category) => (
            <div key={category._id} className="text-center">
              <Link
                to={`/category/${category._id}`}
                className="flex flex-col items-center w-full p-2 rounded-lg bg-white-900 hover:bg-blue-600 transition-colors"
                onClick={onClose}
              >
                <div className="w-16 h-16 mb-1 rounded-full bg-white flex items-center justify-center overflow-hidden border-2 border-amber-500 ring-1 ring-amber-300">
                  <img
                    src={resolveImageUrl(category.image) || `https://via.placeholder.com/150?text=${category.name.charAt(0)}`}
                    alt={category.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <span className="text-xs font-medium text-black">
                  {category.name}
                </span>
              </Link>
            </div>
          ))}
        </div>

        {/* Quick Links */}
        <div className="mt-6 pt-4">
          <h4 className="text-black font-semibold mb-2">Quick Links</h4>
          <Link
            to="/account"
            className="flex items-center px-4 py-2 text-black hover:bg-blue-600 rounded-lg transition-colors text-sm"
            onClick={onClose}
          >
            <span className="ml-2">My Account</span>
          </Link>
          <Link
            to="/wishlist"
            className="flex items-center px-4 py-2 text-black hover:bg-blue-600 rounded-lg transition-colors text-sm"
            onClick={onClose}
          >
            <span className="ml-2">Wishlist</span>
          </Link>
          <Link
            to="/my-orders"
            className="flex items-center px-4 py-2 text-black hover:bg-blue-600 rounded-lg transition-colors text-sm"
            onClick={onClose}
          >
            <span className="ml-2">My Orders</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default MobileViewCategory;
