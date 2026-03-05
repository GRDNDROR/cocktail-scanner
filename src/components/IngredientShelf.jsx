import React, { useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Trash2, Wine, X } from 'lucide-react';
import BottleImage from './shared/BottleImage';
import { getCategoryImageUrl } from '../services/bottleImageService';
import { useBar } from '../context/BarContext';

const categoryColors = {
  whiskey: 'bg-whiskey', bourbon: 'bg-whiskey', scotch: 'bg-whiskey',
  gin: 'bg-gin', rum: 'bg-rum', vodka: 'bg-vodka text-navy',
  tequila: 'bg-tequila-green', mezcal: 'bg-mezcal',
  brandy: 'bg-whiskey', cognac: 'bg-whiskey',
  vermouth: 'bg-vermouth', amaro: 'bg-vermouth',
  bitters: 'bg-bitters-orange', liqueur: 'bg-liqueur',
  wine: 'bg-vermouth', champagne: 'bg-gold text-navy',
  beer: 'bg-bitters-orange', other: 'bg-secondary',
};

const categoryBorderColors = {
  whiskey: 'border-whiskey/30', bourbon: 'border-whiskey/30', scotch: 'border-whiskey/30',
  gin: 'border-gin/30', rum: 'border-rum/30', vodka: 'border-white/20',
  tequila: 'border-tequila-green/30', mezcal: 'border-mezcal/30',
  brandy: 'border-whiskey/30', cognac: 'border-whiskey/30',
  vermouth: 'border-vermouth/30', amaro: 'border-vermouth/30',
  bitters: 'border-bitters-orange/30', liqueur: 'border-liqueur/30',
  wine: 'border-vermouth/30', champagne: 'border-gold/30',
  beer: 'border-bitters-orange/30', other: 'border-white/10',
};

const containerVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

const itemReduced = {
  hidden: { opacity: 1, y: 0 },
  show: { opacity: 1, y: 0 },
};

export default function IngredientShelf({ bottles, onBottleSelect, onClearShelf }) {
  const prefersReduced = useReducedMotion();
  const { removeBottle } = useBar();

  // Group bottles by category
  const grouped = useMemo(() => {
    const groups = {};
    bottles.forEach((bottle) => {
      const cat = bottle.category || 'other';
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(bottle);
    });
    // Sort categories by count (most bottles first)
    return Object.entries(groups).sort((a, b) => b[1].length - a[1].length);
  }, [bottles]);

  if (!bottles || bottles.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
        <Wine size={56} className="text-secondary/40 mb-4" />
        <h3 className="text-lg font-display font-bold text-primary mb-2">Your bar is empty</h3>
        <p className="text-secondary text-sm max-w-xs">
          Scan your first bottle to get started and discover cocktails you can make.
        </p>
      </div>
    );
  }

  return (
    <div className="px-4 py-6">
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-xl font-display font-bold text-primary">
          My Bar ({bottles.length})
        </h2>
        <button
          onClick={onClearShelf}
          aria-label="Clear all bottles from bar"
          className="flex items-center gap-1.5 text-secondary text-xs hover:text-vermouth transition-colors"
        >
          <Trash2 size={14} />
          Clear All
        </button>
      </div>

      <motion.div
        className="space-y-5"
        variants={containerVariants}
        initial="hidden"
        animate="show"
      >
        {grouped.map(([category, categoryBottles]) => {
          const badgeClass = categoryColors[category] || 'bg-secondary';
          const borderClass = categoryBorderColors[category] || 'border-white/10';
          return (
            <motion.div
              key={category}
              variants={prefersReduced ? itemReduced : itemVariants}
            >
              {/* Category header with generic spirit image */}
              <div className="flex items-center gap-2 mb-3">
                {getCategoryImageUrl(category) ? (
                  <img
                    src={getCategoryImageUrl(category, 'Small')}
                    alt={category}
                    className="w-10 h-14 object-contain shrink-0 drop-shadow-md"
                  />
                ) : (
                  <Wine size={20} className="text-secondary/40 shrink-0" />
                )}
                <div>
                  <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${badgeClass}`}>
                    {category}
                  </span>
                  <span className="text-secondary text-xs ml-2">
                    {categoryBottles.length} bottle{categoryBottles.length > 1 ? 's' : ''}
                  </span>
                </div>
              </div>

              {/* Bottles in this category */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {categoryBottles.map((bottle, i) => (
                  <motion.div
                    key={bottle.name + i}
                    variants={prefersReduced ? itemReduced : itemVariants}
                    className={`relative bg-card rounded-xl border ${borderClass} overflow-hidden active:scale-[0.97] transition-transform`}
                  >
                    {/* Remove button */}
                    <button
                      onClick={(e) => { e.stopPropagation(); removeBottle(bottle.name); }}
                      className="absolute top-1.5 right-1.5 z-10 w-5 h-5 rounded-full bg-navy/70 flex items-center justify-center hover:bg-red-500/80 transition-colors"
                      aria-label={`Remove ${bottle.name}`}
                    >
                      <X size={10} className="text-primary" />
                    </button>

                    <button
                      onClick={() => onBottleSelect(bottle)}
                      className="w-full p-3 flex flex-col items-center text-center"
                    >
                      {/* Scanned photo is the real image; product search as bonus */}
                      {bottle.imageUrl ? (
                        <div className="w-16 h-20 mb-2 rounded-lg overflow-hidden bg-white/5 border border-white/10 shadow-md">
                          <img
                            src={bottle.imageUrl}
                            alt={bottle.name}
                            className="w-full h-full object-cover"
                            loading="lazy"
                          />
                        </div>
                      ) : (
                        <BottleImage bottle={bottle} size="md" className="mb-2" />
                      )}
                      <h4 className="text-xs font-semibold text-primary leading-tight mb-0.5 line-clamp-2">
                        {bottle.name}
                      </h4>
                      <span className="text-[10px] text-secondary">{bottle.abv}% ABV</span>
                    </button>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
}
