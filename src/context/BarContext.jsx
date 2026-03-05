import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';

const BarContext = createContext();

function loadFromStorage(key, fallback) {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : fallback;
  } catch {
    return fallback;
  }
}

export function BarProvider({ children }) {
  const [bottles, setBottles] = useState(() => loadFromStorage('scannedBottles', []));

  useEffect(() => {
    localStorage.setItem('scannedBottles', JSON.stringify(bottles));
  }, [bottles]);

  const addBottle = useCallback((bottle) => {
    setBottles((prev) => {
      if (prev.some((b) => b.name === bottle.name)) return prev;
      return [...prev, bottle];
    });
  }, []);

  const removeBottle = useCallback((bottleName) => {
    setBottles((prev) => prev.filter((b) => b.name !== bottleName));
  }, []);

  const clearShelf = useCallback(() => setBottles([]), []);

  return (
    <BarContext.Provider value={{ bottles, addBottle, removeBottle, clearShelf }}>
      {children}
    </BarContext.Provider>
  );
}

export const useBar = () => useContext(BarContext);
