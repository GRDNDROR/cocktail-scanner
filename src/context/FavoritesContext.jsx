import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';

const FavoritesContext = createContext();

function loadFromStorage(key, fallback) {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : fallback;
  } catch {
    return fallback;
  }
}

export function FavoritesProvider({ children }) {
  const [favorites, setFavorites] = useState(() => loadFromStorage('favorites', []));

  useEffect(() => {
    localStorage.setItem('favorites', JSON.stringify(favorites));
  }, [favorites]);

  const toggleFavorite = useCallback((cocktailId) => {
    setFavorites((prev) =>
      prev.includes(cocktailId)
        ? prev.filter((id) => id !== cocktailId)
        : [...prev, cocktailId]
    );
  }, []);

  const isFavorite = useCallback(
    (cocktailId) => favorites.includes(cocktailId),
    [favorites]
  );

  return (
    <FavoritesContext.Provider value={{ favorites, toggleFavorite, isFavorite }}>
      {children}
    </FavoritesContext.Provider>
  );
}

export const useFavorites = () => useContext(FavoritesContext);
