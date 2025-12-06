import React, { createContext, useState, useEffect, useContext } from 'react';
import { API_BASE_URL } from '../utils/constants';

const MetaContext = createContext();

export const useMeta = () => useContext(MetaContext);

export const MetaProvider = ({ children }) => {
    const [navbarCategories, setNavbarCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchMeta = async () => {
            try {
                setLoading(true);
                const res = await fetch(`${API_BASE_URL}/meta/navbar`);
                if (!res.ok) {
                    throw new Error('Failed to fetch navigation metadata');
                }
                const data = await res.json();
                setNavbarCategories(data.data || []);
            } catch (err) {
                console.error("Meta fetch error:", err);
                setError(err.message);
                setNavbarCategories([]); // Fallback to empty on error
            } finally {
                setLoading(false);
            }
        };

        fetchMeta();
    }, []);

    const value = { navbarCategories, loading, error };

    return (
        <MetaContext.Provider value={value}>{children}</MetaContext.Provider>
    );
};