import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Plus, X, ShieldCheck, ShieldAlert, ShieldQuestion } from 'lucide-react';
import BottleImage from './shared/BottleImage';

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

const confidenceIcons = {
  high: ShieldCheck,
  medium: ShieldAlert,
  low: ShieldQuestion,
};

export default function BottleResult({ bottle, onAddToBar, onDismiss }) {
  const prefersReduced = useReducedMotion();
  const ConfIcon = confidenceIcons[bottle.confidence] || ShieldQuestion;
  const badgeClass = categoryColors[bottle.category] || 'bg-secondary';

  return (
    <motion.div
      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, scale: 0.9, y: 30 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9, y: 30 }}
      className="bg-card rounded-2xl p-5 max-w-sm w-full mx-auto shadow-xl border border-white/5"
    >
      <div className="flex justify-between items-start mb-3">
        <div className="flex gap-3 items-start flex-1 min-w-0">
          {/* Scanned photo is the real bottle; fall back to product search */}
          {bottle.imageUrl ? (
            <div className="w-20 h-24 shrink-0 rounded-xl overflow-hidden bg-white/5 border border-white/10 shadow-lg">
              <img src={bottle.imageUrl} alt={bottle.name} className="w-full h-full object-cover" />
            </div>
          ) : (
            <BottleImage bottle={bottle} size="lg" className="shrink-0" />
          )}
          <div className="min-w-0">
            <h3 className="text-lg font-display font-bold text-primary leading-tight">
              {bottle.name}
            </h3>
            <span className={`inline-block mt-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${badgeClass}`}>
              {bottle.category}
            </span>
          </div>
        </div>
        <button onClick={onDismiss} className="text-secondary hover:text-primary transition-colors p-1 shrink-0" aria-label={`Dismiss ${bottle.name}`}>
          <X size={20} />
        </button>
      </div>

      <div className="flex items-center gap-3 text-sm text-secondary mb-3">
        <span className="font-medium text-primary">{bottle.abv}% ABV</span>
        <span className="text-secondary/40">|</span>
        <span>{bottle.origin}</span>
        <span className="text-secondary/40">|</span>
        <span className="flex items-center gap-1">
          <ConfIcon size={14} />
          {bottle.confidence}
        </span>
      </div>

      <div className="flex flex-wrap gap-1.5 mb-5">
        {bottle.flavor_profile?.map((flavor, i) => (
          <span
            key={i}
            className="px-2.5 py-1 rounded-full bg-navy text-secondary text-xs border border-white/5"
          >
            {flavor}
          </span>
        ))}
      </div>

      <button
        onClick={() => onAddToBar(bottle)}
        className="w-full py-3 rounded-xl bg-gold text-navy font-semibold text-sm flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
      >
        <Plus size={18} aria-hidden="true" />
        Add to My Bar
      </button>
    </motion.div>
  );
}
