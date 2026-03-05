import React from 'react';
import { motion } from 'framer-motion';
import { usePreferences } from '../../context/PreferencesContext';

export default function MeasurementToggle({ compact = false }) {
  const { measureUnit, toggleUnit } = usePreferences();

  return (
    <button
      onClick={toggleUnit}
      className={`relative flex items-center rounded-full bg-card border border-white/10 ${
        compact ? 'h-7 w-14 text-[10px]' : 'h-8 w-16 text-xs'
      }`}
      aria-label={`Switch to ${measureUnit === 'oz' ? 'milliliters' : 'ounces'}`}
    >
      <motion.div
        className="absolute top-0.5 bottom-0.5 w-1/2 rounded-full bg-gold/20"
        animate={{ left: measureUnit === 'oz' ? '2px' : '50%' }}
        transition={{ type: 'spring', damping: 20, stiffness: 300 }}
      />
      <span
        className={`relative z-10 flex-1 text-center font-medium ${
          measureUnit === 'oz' ? 'text-gold' : 'text-secondary'
        }`}
      >
        oz
      </span>
      <span
        className={`relative z-10 flex-1 text-center font-medium ${
          measureUnit === 'ml' ? 'text-gold' : 'text-secondary'
        }`}
      >
        ml
      </span>
    </button>
  );
}
