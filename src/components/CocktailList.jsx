import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ChevronRight, AlertCircle } from 'lucide-react';

const categoryColors = {
  whiskey: 'text-whiskey', bourbon: 'text-whiskey', scotch: 'text-whiskey',
  gin: 'text-gin', rum: 'text-rum', vodka: 'text-vodka',
  tequila: 'text-tequila-green', mezcal: 'text-mezcal',
  brandy: 'text-whiskey', cognac: 'text-whiskey',
  vermouth: 'text-vermouth', amaro: 'text-vermouth',
  champagne: 'text-gold', wine: 'text-vermouth',
  bitters: 'text-bitters-orange', liqueur: 'text-liqueur',
};

const difficultyBadge = {
  easy: 'bg-tequila-green/20 text-tequila-green',
  medium: 'bg-gold/20 text-gold',
  hard: 'bg-vermouth/20 text-vermouth',
  expert: 'bg-red-500/20 text-red-400',
};

const tierBadge = {
  beginner: 'bg-green-500/15 text-green-400',
  advanced: 'bg-red-500/15 text-red-400',
  competition: 'bg-purple-500/15 text-purple-400',
};

const containerVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 40 },
  show: { opacity: 1, y: 0, transition: { type: 'spring', damping: 20 } },
};

const cardReduced = {
  hidden: { opacity: 1 },
  show: { opacity: 1 },
};

export default function CocktailList({ cocktails, almostThere, onSelectCocktail, title }) {
  const prefersReduced = useReducedMotion();

  if ((!cocktails || cocktails.length === 0) && (!almostThere || almostThere.length === 0)) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
        <AlertCircle size={48} className="text-secondary/40 mb-4" />
        <h3 className="text-lg font-display font-bold text-primary mb-2">No cocktails yet</h3>
        <p className="text-secondary text-sm max-w-xs">
          Add more bottles to your bar to unlock recipes.
        </p>
      </div>
    );
  }

  return (
    <div className="px-4 py-6">
      {cocktails && cocktails.length > 0 && (
        <>
          <h2 className="text-xl font-display font-bold text-primary mb-4">
            {title || 'Perfect Match'}
          </h2>
          <motion.div
            className="space-y-3 mb-8"
            variants={containerVariants}
            initial="hidden"
            animate="show"
          >
            {cocktails.map((c) => (
              <CocktailCard
                key={c.id}
                cocktail={c}
                onSelect={onSelectCocktail}
                prefersReduced={prefersReduced}
              />
            ))}
          </motion.div>
        </>
      )}

      {almostThere && almostThere.length > 0 && (
        <>
          <h2 className="text-xl font-display font-bold text-gold mb-4">Almost There</h2>
          <motion.div
            className="space-y-3"
            variants={containerVariants}
            initial="hidden"
            animate="show"
          >
            {almostThere.map(({ cocktail, missing }) => (
              <CocktailCard
                key={cocktail.id}
                cocktail={cocktail}
                missing={missing}
                onSelect={onSelectCocktail}
                prefersReduced={prefersReduced}
              />
            ))}
          </motion.div>
        </>
      )}
    </div>
  );
}

function CocktailCard({ cocktail, missing, onSelect, prefersReduced }) {
  const catColor = categoryColors[cocktail.category] || 'text-secondary';
  const diffBadge = difficultyBadge[cocktail.difficulty] || difficultyBadge.easy;

  return (
    <motion.button
      variants={prefersReduced ? cardReduced : cardVariants}
      onClick={() => onSelect(cocktail)}
      className="w-full bg-card rounded-xl p-4 text-left border border-white/5 flex items-center gap-3 active:scale-[0.98] transition-transform"
    >
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <h3 className="text-sm font-semibold text-primary truncate">{cocktail.name}</h3>
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${diffBadge}`}>
            {cocktail.difficulty}
          </span>
          {cocktail.tier && tierBadge[cocktail.tier] && (
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${tierBadge[cocktail.tier]}`}>
              {cocktail.tier}
            </span>
          )}
        </div>
        <p className={`text-xs ${catColor} font-medium mb-1`}>{cocktail.category}</p>
        <p className="text-xs text-secondary line-clamp-1">{cocktail.description}</p>
        {missing && (
          <p className="text-xs text-gold mt-1">
            Missing: {missing}
          </p>
        )}
      </div>
      <ChevronRight size={18} className="text-secondary shrink-0" />
    </motion.button>
  );
}
