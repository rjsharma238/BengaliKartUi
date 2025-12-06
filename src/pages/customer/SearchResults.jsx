import React, { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProductGrid from '../../components/customer/Products/ProductGrid';
import { useProducts } from '../../context/ProductContext';

const SearchResults = () => {
  const [params] = useSearchParams();
  const q = (params.get('q') || '').trim();
  const { products, loading, fetchProducts } = useProducts();

  useEffect(() => {
    if (q) {
      fetchProducts({ search: q, limit: 24 });
    } else {
      fetchProducts({ limit: 0 }); // Clear results if query is empty
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-gray-900">
          {q ? `Results for "${q}"` : 'Search'}
        </h1>
      </div>

      {q ? (
        <ProductGrid products={products} isLoading={loading} />
      ) : (
        <div className="text-gray-600">Type something in the search box to see results.</div>
      )}
    </div>
  );
};

export default SearchResults;