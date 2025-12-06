import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { API_BASE_URL } from "../../utils/constants";

import { resolveImageUrl } from "../../utils/helpers";
const Categories = ({ label }) => {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const res = await fetch(`${API_BASE_URL}/categories`);
                const data = await res.json();
                if (res.ok) {
                    setCategories(data.data || []);
                }
            } catch (error) {
                console.error("Failed to fetch categories:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchCategories();
    }, []);

    return (
        <div className="bg-gray-50" style={{
            background: `
      radial-gradient(circle at top left, rgba(255, 255, 200, 0.5), transparent 60%),
      radial-gradient(circle at bottom right, rgba(255, 255, 200, 0.5), transparent 60%),
      white
    `,
        }}>
            <div className="container mx-auto px-4 py-6">
                <div className="mb-6">
                    <h1 className="text-2xl font-bold text-gray-900">{label || "All Categories"}</h1>
                    <p className="text-sm text-gray-600 mt-1">
                        Browse all categories available in the store
                    </p>
                </div>

                {loading ? (
                    <div>Loading categories...</div>
                ) : (
                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-4">
                        {categories.map((cat) => {
                            const imageSrc = resolveImageUrl(cat.image) || `https://via.placeholder.com/150?text=${cat.name.charAt(0)}`;
                            return (
                                <Link
                                    key={cat._id}
                                    to={`/category/${cat._id}`}
                                    className="group bg-white border border-gray-200 rounded-xl p-4 flex flex-col items-center text-center hover:shadow-md transition-shadow"
                                >
                                    <div className="w-20 h-20 rounded-full overflow-hidden border border-gray-200 flex items-center justify-center bg-gray-50">
                                        <img src={imageSrc} alt={cat.name} className="w-full h-full object-cover" />
                                    </div>
                                    <div className="mt-2 text-sm font-semibold text-gray-900 group-hover:text-blue-600 line-clamp-2">
                                        {cat.name}
                                    </div>
                                    {Array.isArray(cat.subcategories) && cat.subcategories.length > 0 && (
                                        <div className="mt-1 text-xs text-gray-500 line-clamp-1">
                                            {cat.subcategories.slice(0, 2).join(", ")}
                                        </div>
                                    )}
                                </Link>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Categories;