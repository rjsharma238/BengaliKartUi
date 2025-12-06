import React, { useEffect, useState } from "react";
import ProductGrid from "../Products/ProductGrid";
import { API_BASE_URL } from "../../../utils/constants";

const ProductSection = ({ title, offerMode = false, query }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSectionProducts = async () => {
      if (!query) return;

      setLoading(true);
      try {
        const params = new URLSearchParams(query).toString();
        const res = await fetch(`${API_BASE_URL}/products?${params}`);
        const data = await res.json();
        if (res.ok) {
          let productList = data.data || [];
          if (query.category && Array.isArray(productList)) {
            productList = productList.filter(product => {
              const productCategoryId = typeof product.category === 'object'
                ? product.category?._id
                : product.category;
              return productCategoryId === query.category;
            });
          }
          setProducts(Array.isArray(productList) ? productList : []);
        } else {
          setProducts([]);
        }
      } catch (error) {
        console.error("Failed to fetch products for section:", error);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchSectionProducts();
  }, [JSON.stringify(query)]); // Refetch when query object changes

  return (
    <section className="my-6">
      {title && (
        <h2 className="text-lg font-semibold mb-3 px-2">{title}</h2>
      )}
      <ProductGrid products={products} isLoading={loading} />
    </section>
  );
};

export default ProductSection;
