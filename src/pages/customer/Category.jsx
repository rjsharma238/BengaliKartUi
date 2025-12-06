import React, { useEffect, useMemo, useState } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import ProductGrid from '../../components/customer/Products/ProductGrid';
import ProductFilters from '../../components/customer/Products/ProductFilters';
import { useProducts } from '../../context/ProductContext';
import { API_BASE_URL } from '../../utils/constants';

const CategoryList = () => {
  const { categoryId } = useParams();
  const [searchParams] = useSearchParams();
  const subcategory = searchParams.get("subcategory");

  const [allCategories, setAllCategories] = useState([]);
  const [filters, setFilters] = useState({});
  const { products, fetchProducts, loading } = useProducts();

  useEffect(() => {
    const fetchAllCategories = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/categories`);
        const data = await res.json();
        if (res.ok) setAllCategories(data.data || []);
      } catch (error) {
        console.error("Failed to fetch all categories:", error);
      }
    };
    fetchAllCategories();
  }, []);

  const currentCategory = useMemo(() => {
    // In a real app, you might fetch a single category by ID/slug from the API
    // For now, we find it from the list of all categories
    return allCategories.find((cat) => cat._id === categoryId);
  }, [categoryId, allCategories]);

  const query = useMemo(() => {
    const q = {};
    if (currentCategory?._id) q.categoryId = currentCategory._id;
    if (subcategory) q.subcategory = subcategory;

    // Price range
    if (filters.priceRange) {
      const [min, max] = String(filters.priceRange).split('-').map(Number);
      if (!isNaN(min)) q.minPrice = min;
      if (!isNaN(max)) q.maxPrice = max;
    }

    // In stock only
    if (filters.inStock) q.inStock = 'true';

    // Size and Colour filters (pass to API)
    if (filters.size) q.size = String(filters.size);
    if (filters.colour) q.colour = String(filters.colour);

    // Sorting (backend supports: newest | price-asc | price-desc)
    const sort = filters.sortBy;
    if (sort) q.sortBy = sort;

    q.page = 1;
    q.limit = 24;
    return q;
  }, [currentCategory, filters, subcategory]);

  useEffect(() => {
    fetchProducts(query);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(query)]);

  const handleFilterChange = (nextFilters) => {
    setFilters(nextFilters || {});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header with Category name + Mobile Filter button */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-gray-900">
          {currentCategory ? currentCategory.name : 'All Products'}
        </h1>

        {/* Mobile filter trigger button */}
        <div className="lg:hidden">
          <ProductFilters
            categories={allCategories}
            onFilterChange={handleFilterChange}
            className="!mb-0" // override default margin
          />
        </div>
      </div>

      {/* Subcategory tags with "All" (default) */}
      {currentCategory?.subcategories?.length > 0 && (
        <div className="w-full overflow-x-auto scrollbar-hide mb-8">
          <div className="flex space-x-2 px-1">
            {/* All */}
            <Link
              to={`/category/${currentCategory._id}`}
              className={`px-3 py-1 text-sm rounded-full shadow-sm transition whitespace-nowrap border ${
                !subcategory
                  ? 'bg-red-600 text-white border-red-600'
                  : 'bg-transparent hover:bg-red-50 text-red-600 border-red-500'
              }`}
            >
              All
            </Link>

            {/* Real subcategories */}
            {currentCategory.subcategories.map((sub, idx) => {
              const slug = String(sub).toLowerCase();
              const isActive = slug === String(subcategory || '').toLowerCase();
              return (
                <Link
                  key={idx}
                  to={`/category/${currentCategory._id}?subcategory=${encodeURIComponent(slug)}`}
                  className={`px-3 py-1 text-sm rounded-full shadow-sm transition whitespace-nowrap border rounded-full ${
                    isActive
                      ? 'bg-red-600 text-white border-red-600'
                      : 'bg-transparent hover:bg-red-50 text-red-600 border-red-500'
                  }`}
                >
                  {sub}
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {/* Page Content */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Desktop Sidebar Filters */}
        <div className="hidden lg:block lg:col-span-1">
          <ProductFilters categories={allCategories} onFilterChange={handleFilterChange} />
        </div>

        {/* Products */}
        <div className="lg:col-span-3">
          <div className="mb-4 text-sm text-gray-600">
            {loading ? 'Loading products…' : `Showing ${products?.length || 0} products`}
          </div>
          <ProductGrid
            products={products || []}
            categories={allCategories || []}
            isLoading={loading}
            selectedCategoryId={currentCategory?._id}
          />
        </div>
      </div>
    </div>
  );
};

export default CategoryList;
