import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { API_BASE_URL } from '../../../utils/constants';

import { resolveImageUrl } from '../../../utils/helpers';
const CategoryList = () => {
    const location = useLocation();
    const [categories, setCategories] = useState([]);
    const [activeCategoryId, setActiveCategoryId] = useState(null);
    const containerRef = useRef(null);

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const res = await fetch(`${API_BASE_URL}/categories?limit=20`); // Fetch a reasonable number for the list
                const data = await res.json();
                if (res.ok) {
                    setCategories(data.data || []);
                }
            } catch (error) {
                console.error("Failed to fetch categories:", error);
            }
        };
        fetchCategories();
    }, []);

    // Sync activeCategorySlug with URL changes (e.g., refresh or manual navigation)
    useEffect(() => {
        if (location.pathname.startsWith('/category/')) {
            const id = location.pathname.split('/')[2];
            setActiveCategoryId(id);
        }
    }, [location, categories]);

    return (
        <nav className="mt-4 relative z-50">
            <div
                ref={containerRef}
                className="flex justify-start md:justify-center max-w-screen-xl mx-auto space-x-6 py-3 overflow-x-auto scrollbar-hide px-2"
            >
                {categories.map((category) => (
                    <div key={category._id} className="relative flex-shrink-0">
                        <Link
                            to={`/category/${category._id}`}
                            className="flex flex-col items-center transition-all"
                        >
                            <div
                                className={`w-20 h-20 rounded-full flex items-center justify-center overflow-hidden border-2 transition-all ${activeCategoryId === category._id
                                    ? 'border-amber-500 bg-amber-50 ring-2 ring-amber-300'
                                    : 'border-amber-400'
                                    }`}
                            >
                                {category.image ? (
                                    <img
                                        src={resolveImageUrl(category.image)}
                                        alt={category.name}
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <span className="text-2xl">🛍️</span> // Fallback emoji
                                )}
                            </div>
                            <span
                                className={`mt-1 text-xs font-semibold text-center transition-colors ${activeCategoryId === category._id
                                    ? 'text-amber-700'
                                    : 'text-black'
                                    }`}
                            >
                                {category.name}
                            </span>
                        </Link>
                    </div>
                ))}
            </div>
        </nav>
    );
};

export default CategoryList;
