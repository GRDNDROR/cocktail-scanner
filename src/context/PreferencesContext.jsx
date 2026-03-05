import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';

const PreferencesContext = createContext();

export function PreferencesProvider({ children }) {
  const [measureUnit, setMeasureUnit] = useState(() => {
    try {
      return localStorage.getItem('measureUnit') || 'oz';
    } catch {
      return 'oz';
    }
  });

  useEffect(() => {
    localStorage.setItem('measureUnit', measureUnit);
  }, [measureUnit]);

  const toggleUnit = useCallback(() => {
    setMeasureUnit((prev) => (prev === 'oz' ? 'ml' : 'oz'));
  }, []);

  return (
    <PreferencesContext.Provider value={{ measureUnit, toggleUnit }}>
      {children}
    </PreferencesContext.Provider>
  );
}

export const usePreferences = () => useContext(PreferencesContext);
