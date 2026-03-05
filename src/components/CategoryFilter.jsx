import React, { useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

const categoryStyles = {
  all: 'bg-gold/20 text-gold border-gold',
  whiskey: 'bg-whiskey/20 text-whiskey border-whiskey',
  bourbon: 'bg-whiskey/20 text-whiskey border-whiskey',
  scotch: 'bg-whiskey/20 text-whiskey border-whiskey',
  rum: 'bg-rum/20 text-rum border-rum',
  vodka: 'bg-vodka/20 text-vodka border-vodka',
  gin: 'bg-gin/20 text-gin border-gin',
  tequila: 'bg-tequila-green/20 text-tequila-green border-tequila-green',
  mezcal: 'bg-mezcal/20 text-mezcal border-mezcal',
  brandy: 'bg-whiskey/20 text-whiskey border-whiskey',
  cognac: 'bg-whiskey/20 text-whiskey border-whiskey',
  vermouth: 'bg-vermouth/20 text-vermouth border-vermouth',
  amaro: 'bg-vermouth/20 text-vermouth border-vermouth',
  champagne: 'bg-gold/20 text-gold border-gold',
  wine: 'bg-vermouth/20 text-vermouth border-vermouth',
  bitters: 'bg-bitters-orange/20 text-bitters-orange border-bitters-orange',
  liqueur: 'bg-liqueur/20 text-liqueur border-liqueur',
};

const inactiveStyle = 'bg-card text-secondary border-white/10';

export default function CategoryFilter({ selectedCategory, onSelectCategory, categories }) {
  const scrollRef = useRef(null);
  const prefersReduced = useReducedMotion();
  const allCategories = ['all', ...(categories || [])];

  return (
    <div
      ref={scrollRef}
      className="flex gap-2 overflow-x-auto pb-2 px-4 scrollbar-hide"
      style={{ WebkitOverflowScrolling: 'touch' }}
    >
      {allCategories.map((cat) => {
        const isActive = selectedCategory === cat;
        const activeStyle = categoryStyles[cat] || categoryStyles.all;

        return (
          <motion.button
            key={cat}
            onClick={() => onSelectCategory(cat)}
            whileTap={prefersReduced ? {} : { scale: 0.95 }}
            className={`shrink-0 px-4 py-1.5 rounded-full text-xs font-medium border transition-colors capitalize ${
              isActive ? activeStyle : inactiveStyle
            }`}
          >
            {cat}
          </motion.button>
        );
      })}
    </div>
  );
}
