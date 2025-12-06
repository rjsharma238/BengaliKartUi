import { useState, useEffect } from 'react';
import { products } from '../utils/dummyData';

export const useProducts = (categoryId = null) => {
  const [productList, setProductList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 500));
        
        let filteredProducts = products;
        
        if (categoryId) {
          filteredProducts = products.filter(
            product => product.categoryId === categoryId
          );
        }
        
        setProductList(filteredProducts);
        setError(null);
      } catch (err) {
        setError('Failed to fetch products');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [categoryId]);

  return { products: productList, loading, error };
};