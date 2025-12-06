import React, { createContext, useContext, useReducer, useEffect, useRef } from 'react';
import { useAuth } from './AuthContext';

const CartContext = createContext();

// Helper to build a stable key for a cart line item based on product id + variant
const buildItemKey = (obj = {}) => {
  const baseId = String(obj.id ?? obj._id ?? '').trim();
  const size = String(obj.variantSize ?? '').toLowerCase().trim();
  const colour = String(obj.variantColour ?? '').toLowerCase().trim();
  // Include combo colours in the key to keep distinct combos as separate lines
  const comboColours = Array.isArray(obj.comboColours)
    ? obj.comboColours.map(c => String(c).toLowerCase().trim()).sort().join('|')
    : '';
  return `${baseId}::${size}::${colour}::${comboColours}`;
};

const cartReducer = (state, action) => {
  switch (action.type) {
    case 'SET_ITEMS': {
      const incoming = Array.isArray(action.payload) ? action.payload : [];
      // normalize keys for all incoming items
      const itemsWithKeys = incoming.map(it => ({ ...it, key: it.key || buildItemKey(it) }));
      return { ...state, items: itemsWithKeys };
    }

    case 'ADD_TO_CART': {
      const incoming = { ...action.payload };
      const key = incoming.key || buildItemKey(incoming);
      const qtyToAdd = Math.max(1, Number(incoming.quantity || 1));

      // Ensure existing items have keys too (backward compatible with old stored carts)
      const itemsWithKeys = state.items.map(it => ({ ...it, key: it.key || buildItemKey(it) }));
      const idx = itemsWithKeys.findIndex(it => it.key === key);

      if (idx !== -1) {
        return {
          ...state,
          items: itemsWithKeys.map((it, i) =>
            i === idx ? { ...it, quantity: (Number(it.quantity) || 0) + qtyToAdd } : it
          )
        };
      }

      return {
        ...state,
        items: [...itemsWithKeys, { ...incoming, key, quantity: qtyToAdd }]
      };
    }

    case 'REMOVE_FROM_CART': {
      const payload = action.payload;
      const isKey = typeof payload === 'string' && payload.includes('::'); // variant-aware key
      return {
        ...state,
        items: state.items
          .map(it => ({ ...it, key: it.key || buildItemKey(it) }))
          .filter(item => (isKey ? item.key !== payload : item.id !== payload))
      };
    }

    case 'UPDATE_QUANTITY': {
      const targetKey = action.payload.key || null;
      const targetId = action.payload.id;
      return {
        ...state,
        items: state.items
          .map(it => ({ ...it, key: it.key || buildItemKey(it) }))
          .map(item => {
            const match = targetKey ? item.key === targetKey : item.id === targetId;
            return match ? { ...item, quantity: action.payload.quantity } : item;
          })
      };
    }

    case 'CLEAR_CART':
      return {
        ...state,
        items: []
      };

    default:
      return state;
  }
};

// Legacy and per-user storage keys
const LEGACY_KEY = 'cartItems';
const PROMPT_AT_KEY = 'loginPromptAt';
const keyForUser = (user) => {
  const uid = user?._id || user?.id || user?.email || null;
  return `cart:${uid || 'guest'}`;
};

const initialState = {
  items: []
};

export const CartProvider = ({ children }) => {
  const { isAuthenticated, user } = useAuth();
  const [cartState, dispatch] = useReducer(cartReducer, initialState);

  // Track which storage key we're using currently
  const currentKeyRef = useRef(keyForUser(isAuthenticated ? user : null));
  const hydratedRef = useRef(false);

  // One-time: remove legacy key pollution after we migrate
  const legacyClearedRef = useRef(false);

  const loadFromStorage = (key) => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
        if (parsed && Array.isArray(parsed.items)) return parsed.items;
      }
    } catch (_) {}
    return [];
  };

  // Hydrate cart from the correct per-user key whenever auth identity changes
  useEffect(() => {
    const newKey = keyForUser(isAuthenticated ? user : null);
    const keyChanged = currentKeyRef.current !== newKey;

    if (!hydratedRef.current || keyChanged) {
      // Load items for this identity
      let items = loadFromStorage(newKey);

      // If nothing stored for this identity, optionally migrate from legacy guest key
      if (items.length === 0) {
        try {
          const legacyRaw = localStorage.getItem(LEGACY_KEY);
          if (legacyRaw) {
            const legacyParsed = JSON.parse(legacyRaw);
            const legacyItems = Array.isArray(legacyParsed)
              ? legacyParsed
              : (legacyParsed?.items || []);

            // IMPORTANT: Do NOT inject legacy guest items into an authenticated user's cart
            // to avoid "automatic items" appearing post-login.
            if (!isAuthenticated && Array.isArray(legacyItems) && legacyItems.length > 0) {
              items = legacyItems;
            }
          }
        } catch (_) {}
      }

      dispatch({ type: 'SET_ITEMS', payload: items });
      hydratedRef.current = true;
      currentKeyRef.current = newKey;
    }
  }, [isAuthenticated, user]);

  // Persist to the correct per-user key whenever items change
  useEffect(() => {
    if (!hydratedRef.current) return; // avoid writing before we load

    try {
      const key = currentKeyRef.current;
      localStorage.setItem(key, JSON.stringify(cartState.items));

      // After we've successfully persisted to per-user key, clear legacy storage only once
      if (!legacyClearedRef.current) {
        try { localStorage.removeItem(LEGACY_KEY); } catch (_) {}
        legacyClearedRef.current = true;
      }
    } catch (_) {}
  }, [cartState.items]);

  // Clear login prompt marker when authenticated
  useEffect(() => {
    if (isAuthenticated) {
      try { localStorage.removeItem(PROMPT_AT_KEY); } catch (_) {}
    }
  }, [isAuthenticated]);

  const addToCart = (product) => {
    // Normalize id from backend (_id) or client (id)
    const normalized = {
      ...product,
      id: product?.id ?? product?._id,
    };
    dispatch({ type: 'ADD_TO_CART', payload: normalized });

    // If user not logged in, start/login prompt timer if not set
    try {
      if (!isAuthenticated) {
        const at = localStorage.getItem(PROMPT_AT_KEY);
        if (!at) {
          localStorage.setItem(PROMPT_AT_KEY, String(Date.now()));
        }
      }
    } catch (_) {}
  };

  const removeFromCart = (productIdOrKey) => {
    dispatch({ type: 'REMOVE_FROM_CART', payload: productIdOrKey });
  };

  const updateQuantity = (productIdOrKey, quantity) => {
    const isKey = typeof productIdOrKey === 'string' && productIdOrKey.includes('::');
    if (quantity <= 0) {
      removeFromCart(productIdOrKey);
      return;
    }
    dispatch({
      type: 'UPDATE_QUANTITY',
      payload: isKey ? { key: productIdOrKey, quantity } : { id: productIdOrKey, quantity }
    });
  };

  const clearCart = () => {
    dispatch({ type: 'CLEAR_CART' });
  };

  const getCartTotal = () => {
    return cartState.items.reduce((total, item) => total + (Number(item.price) || 0) * item.quantity, 0);
  };

  const getCartItemsCount = () => {
    return cartState.items.reduce((count, item) => count + item.quantity, 0);
  };

  // Prompt helpers for 10-minute login reminder
  const getLoginPromptDue = () => {
    try {
      if (isAuthenticated) return false;
      const at = Number(localStorage.getItem(PROMPT_AT_KEY) || 0);
      if (!at) return false;
      return Date.now() - at >= 10 * 60 * 1000;
    } catch (_) {
      return false;
    }
  };

  const resetLoginPrompt = () => {
    try { localStorage.setItem(PROMPT_AT_KEY, String(Date.now())); } catch (_) {}
  };

  const clearLoginPrompt = () => {
    try { localStorage.removeItem(PROMPT_AT_KEY); } catch (_) {}
  };

  return (
    <CartContext.Provider
      value={{
        cartItems: cartState.items,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        getCartTotal,
        getCartItemsCount,
        getLoginPromptDue,
        resetLoginPrompt,
        clearLoginPrompt,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};