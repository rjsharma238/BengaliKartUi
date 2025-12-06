import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { useAuth } from './AuthContext';

const WishlistContext = createContext();

const STORAGE_KEY = 'wishlistItems';

const reducer = (state, action) => {
  switch (action.type) {
    case 'ADD': {
      const id = action.payload?.id ?? action.payload?._id;
      if (!id) return state;
      if (state.items.some(it => (it.id ?? it._id) === id)) return state;
      return { ...state, items: [...state.items, { ...action.payload, id }] };
    }
    case 'REMOVE': {
      const id = action.payload;
      return { ...state, items: state.items.filter(it => (it.id ?? it._id) !== id) };
    }
    case 'CLEAR':
      return { ...state, items: [] };
    case 'SET':
      return { ...state, items: Array.isArray(action.payload) ? action.payload : [] };
    default:
      return state;
  }
};

const initialState = { items: [] };

export const WishlistProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [state, dispatch] = useReducer(
    reducer,
    initialState,
    (init) => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            return { items: parsed };
          }
          if (parsed && Array.isArray(parsed.items)) {
            return { items: parsed.items };
          }
        }
      } catch (_) {}
      return init;
    }
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.items));
    } catch (_) {}
  }, [state.items]);

  const addToWishlist = (product) => {
    const normalized = { ...product, id: product?.id ?? product?._id };
    dispatch({ type: 'ADD', payload: normalized });
  };

  const removeFromWishlist = (id) => dispatch({ type: 'REMOVE', payload: id });

  const clearWishlist = () => dispatch({ type: 'CLEAR' });

  const isInWishlist = (id) => state.items.some(it => (it.id ?? it._id) === id);

  const getWishlistCount = () => state.items.length;

  return (
    <WishlistContext.Provider value={{
      items: state.items,
      addToWishlist,
      removeFromWishlist,
      clearWishlist,
      isInWishlist,
      getWishlistCount,
      isAuthenticated
    }}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within a WishlistProvider');
  return ctx;
};