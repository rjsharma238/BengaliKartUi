import React, { createContext, useContext, useReducer, useCallback } from 'react';
import { API_BASE_URL } from '../utils/constants';
import { useAuth } from './AuthContext';

const ProductContext = createContext();

const TYPES = {
  SET_LOADING: 'SET_LOADING',
  SET_ERROR: 'SET_ERROR',
  SET_PRODUCTS: 'SET_PRODUCTS',
  SET_PAGINATION: 'SET_PAGINATION',
  SET_PRODUCT: 'SET_PRODUCT',
  SET_CATEGORIES: 'SET_CATEGORIES', // New type for categories
};

const initialState = {
  products: [],
  product: null,
  categories: [], // New state for categories
  page: 1,
  limit: 20,
  total: 0,
  totalPages: 0,
  loading: false,
  error: null,
};

const reducer = (state, action) => {
  switch (action.type) {
    case TYPES.SET_LOADING:
      return { ...state, loading: action.payload, error: null };
    case TYPES.SET_ERROR:
      return { ...state, loading: false, error: action.payload };
    case TYPES.SET_PRODUCTS:
      return { ...state, products: action.payload, loading: false, error: null };
    case TYPES.SET_PAGINATION:
      return { ...state, ...action.payload };
    case TYPES.SET_PRODUCT:
      return { ...state, product: action.payload, loading: false, error: null };
    case TYPES.SET_CATEGORIES: // New case for categories
      return { ...state, categories: action.payload, loading: false, error: null };
    default:
      return state;
  }
};

export const ProductProvider = ({ children }) => {
  const [state, dispatch] = useReducer(reducer, initialState);
  const { getToken } = useAuth();

  // Utility to build query string from params
  const toQuery = (params = {}) => {
    const q = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') q.set(k, v);
    });
    return q.toString();
  };

  // Normalize product from backend -> frontend
  const normalizeProduct = (p) => ({
    ...p,
    id: p._id, // frontend convenience
    rating: p.rating ?? p.ratingAverage ?? 0,
    reviewCount: p.reviewCount ?? p.ratingCount ?? 0,
    inStock: p.inStock ?? p.isInStock,
  });

  // Fetch list of products
  const fetchProducts = useCallback(async (params = {}) => {
    dispatch({ type: TYPES.SET_LOADING, payload: true });
    try {
      const query = toQuery(params);
      const res = await fetch(`${API_BASE_URL}/products${query ? `?${query}` : ''}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || 'Failed to fetch products');

      const normalized = (data.data || []).map(normalizeProduct);

      dispatch({ type: TYPES.SET_PRODUCTS, payload: normalized });
      dispatch({
        type: TYPES.SET_PAGINATION,
        payload: {
          page: data.page || 1,
          limit: data.limit || 20,
          total: data.total || normalized.length,
          totalPages: data.totalPages || 1,
        },
      });
      return { success: true, data: normalized };
    } catch (err) {
      dispatch({ type: TYPES.SET_ERROR, payload: err.message || 'Failed to fetch products' });
      return { success: false, error: err.message };
    }
  }, []);

  // Fetch single product by ID
  const fetchProductById = useCallback(async (id) => {
    dispatch({ type: TYPES.SET_LOADING, payload: true });
    try {
      const res = await fetch(`${API_BASE_URL}/products/${id}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || 'Failed to fetch product');

      const normalized = normalizeProduct(data.data);
      dispatch({ type: TYPES.SET_PRODUCT, payload: normalized });
      return { success: true, data: normalized };
    } catch (err) {
      dispatch({ type: TYPES.SET_ERROR, payload: err.message || 'Failed to fetch product' });
      return { success: false, error: err.message };
    }
  }, []);

  // Add review
  const addReview = useCallback(
    async (productId, { rating, comment }) => {
      try {
        const token = getToken && getToken();
        const res = await fetch(`${API_BASE_URL}/products/${productId}/reviews`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({ rating, comment }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.message || 'Failed to add review');

        // Refresh product after adding review
        await fetchProductById(productId);
        return { success: true, data };
      } catch (err) {
        return { success: false, error: err.message || 'Failed to add review' };
      }
    },
    [getToken, fetchProductById]
  );

  // Fetch categories
  const fetchCategories = useCallback(async () => {
    dispatch({ type: TYPES.SET_LOADING, payload: true });
    try {
      const res = await fetch(`${API_BASE_URL}/meta/navbar`);
      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || 'Failed to fetch categories');

      dispatch({ type: TYPES.SET_CATEGORIES, payload: data.data || [] });
      return { success: true, data: data.data };
    } catch (err) {
      dispatch({ type: TYPES.SET_ERROR, payload: err.message || 'Failed to fetch categories' });
      return { success: false, error: err.message };
    }
  }, []);

  const clearError = () => dispatch({ type: TYPES.SET_ERROR, payload: null });

  return (
    <ProductContext.Provider
      value={{
        ...state,
        fetchProducts,
        fetchProductById,
        addReview,
        fetchCategories, // Add fetchCategories to context value
        clearError,
      }}
    >
      {children}
    </ProductContext.Provider>
  );
};

export const useProducts = () => {
  const context = useContext(ProductContext);
  if (!context) {
    throw new Error('useProducts must be used within a ProductProvider');
  }
  return context;
};
