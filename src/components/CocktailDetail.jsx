import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft, Heart, Share2, ChevronRight, ChevronLeft,
  GlassWater, RefreshCw, Shuffle, Filter, Leaf, Hammer,
  Snowflake, Layers, Zap, Circle, Timer, Flame,
} from 'lucide-react';
import { usePreferences } from '../context/PreferencesContext';
import { useToast } from '../context/ToastContext';
import { convertAmount } from '../data/measurements';
import { getPrepRecipesForCocktail } from '../data/index';
import MeasurementToggle from './shared/MeasurementToggle';

const stepIcons = {
  pour: GlassWater, stir: RefreshCw, shake: Shuffle, strain: Filter,
  garnish: Leaf, muddle: Hammer, ice: Snowflake, build: Layers,
  layer: Layers, blend: Zap, rim: Circle, flame: Flame,
  heat: Flame, wait: Timer, store: Layers, smoke: Flame,
};

const categoryGradients = {
  whiskey: 'from-whiskey/40 to-navy', bourbon: 'from-whiskey/40 to-navy',
  scotch: 'from-whiskey/40 to-navy', gin: 'from-gin/40 to-navy',
  rum: 'from-rum/40 to-navy', vodka: 'from-vodka/20 to-navy',
  tequila: 'from-tequila-green/40 to-navy', mezcal: 'from-mezcal/40 to-navy',
  brandy: 'from-whiskey/40 to-navy', cognac: 'from-whiskey/40 to-navy',
  vermouth: 'from-vermouth/40 to-navy', amaro: 'from-vermouth/40 to-navy',
  champagne: 'from-gold/40 to-navy', wine: 'from-vermouth/40 to-navy',
  bitters: 'from-bitters-orange/40 to-navy', liqueur: 'from-liqueur/40 to-navy',
};

const tierBadges = {
  beginner: 'bg-green-500/20 text-green-400',
  classic: 'bg-gold/20 text-gold',
  advanced: 'bg-red-500/20 text-red-400',
  competition: 'bg-purple-500/20 text-purple-400',
};

export default function CocktailDetail({ cocktail, onBack, isFavorite, onToggleFavorite, onSelectDIY }) {
  const prefersReduced = useReducedMotion();
  const { measureUnit } = usePreferences();
  const { showToast } = useToast();
  const [currentStep, setCurrentStep] = useState(0);
  const [timerActive, setTimerActive] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);

  const step = cocktail.steps[currentStep];
  const gradient = categoryGradients[cocktail.category] || 'from-gold/40 to-navy';

  const startTimer = useCallback((duration) => {
    setTimeLeft(duration);
    setTimerActive(true);
  }, []);

  useEffect(() => {
    if (!timerActive || timeLeft <= 0) {
      if (timerActive) setTimerActive(false);
      return;
    }
    const id = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearInterval(id);
  }, [timerActive, timeLeft]);

  // Get DIY prep recipes for this cocktail
  const prepRecipes = useMemo(
    () => getPrepRecipesForCocktail(cocktail.id),
    [cocktail.id]
  );

  const getDisplayAmount = (ingredient) => {
    if (measureUnit === 'ml' && ingredient.amountMl) {
      return ingredient.amountMl;
    }
    if (measureUnit === 'ml') {
      return convertAmount(ingredient.amount, 'ml');
    }
    return ingredient.amount;
  };

  const shareRecipe = async () => {
    const text = `${cocktail.name}\n\n${cocktail.ingredients.map((i) => `${getDisplayAmount(i)} ${i.name}`).join('\n')}\n\n${cocktail.steps.map((s, i) => `${i + 1}. ${s.instruction}`).join('\n')}`;
    try {
      await navigator.clipboard.writeText(text);
      showToast('Recipe copied to clipboard!', 'success');
    } catch {
      showToast('Could not copy recipe.', 'error');
    }
  };

  const StepIcon = stepIcons[step?.icon] || GlassWater;
  const tierBadge = cocktail.tier ? tierBadges[cocktail.tier] : null;

  return (
    <div className="min-h-screen pb-24">
      {/* Hero */}
      <div className={`bg-gradient-to-b ${gradient} px-4 pt-4 pb-8`}>
        <div className="flex items-center justify-between mb-6">
          <button onClick={onBack} className="p-2 -ml-2 text-primary" aria-label="Go back">
            <ArrowLeft size={22} />
          </button>
          <div className="flex gap-2 items-center">
            <MeasurementToggle compact />
            <button onClick={shareRecipe} className="p-2 text-secondary hover:text-primary transition-colors" aria-label="Share recipe">
              <Share2 size={20} />
            </button>
            <button onClick={() => onToggleFavorite(cocktail.id)} className="p-2" aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}>
              <Heart size={20} className={isFavorite ? 'fill-vermouth text-vermouth' : 'text-secondary'} />
            </button>
          </div>
        </div>
        <h1 className="text-3xl font-display font-bold text-primary mb-2">{cocktail.name}</h1>
        <p className="text-secondary text-sm mb-3">{cocktail.description}</p>
        {cocktail.source && (
          <p className="text-secondary/60 text-xs mb-3 italic">{typeof cocktail.source === 'string' ? cocktail.source : cocktail.source.competition}</p>
        )}
        <div className="flex gap-2 text-xs flex-wrap">
          <span className="px-2.5 py-1 rounded-full bg-white/10 text-primary">{cocktail.difficulty}</span>
          {tierBadge && (
            <span className={`px-2.5 py-1 rounded-full ${tierBadge}`}>{cocktail.tier}</span>
          )}
          <span className="px-2.5 py-1 rounded-full bg-white/10 text-primary">{cocktail.glass} glass</span>
          {cocktail.garnish && (
            <span className="px-2.5 py-1 rounded-full bg-white/10 text-primary">{cocktail.garnish}</span>
          )}
        </div>
      </div>

      {/* Ingredients */}
      <div className="px-4 py-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-display font-bold text-primary">Ingredients</h2>
          <span className="text-xs text-secondary">
            Showing in {measureUnit}
          </span>
        </div>
        <div className="space-y-2">
          {cocktail.ingredients.map((ing, i) => {
            const diyRecipe = prepRecipes.find((r) =>
              ing.name.toLowerCase().includes(r.name.toLowerCase().replace(/\s*\(.*\)/, '')) ||
              r.name.toLowerCase().includes(ing.name.toLowerCase())
            );
            return (
            <motion.div
              key={i}
              initial={prefersReduced ? {} : { opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.07 }}
              className="flex justify-between items-center bg-card rounded-lg px-4 py-2.5 border border-white/5"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-sm text-primary">{ing.name}</span>
                {diyRecipe && onSelectDIY && (
                  <button
                    onClick={(e) => { e.stopPropagation(); onSelectDIY(diyRecipe); }}
                    className="shrink-0 px-1.5 py-0.5 rounded text-[9px] font-medium bg-amber-500/20 text-amber-400 hover:bg-amber-500/30 transition-colors"
                  >
                    DIY
                  </button>
                )}
              </div>
              <AnimatePresence mode="wait">
                <motion.span
                  key={`${measureUnit}-${i}`}
                  initial={prefersReduced ? {} : { y: -8, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={prefersReduced ? {} : { y: 8, opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className="text-sm text-gold font-medium"
                >
                  {getDisplayAmount(ing)}
                </motion.span>
              </AnimatePresence>
            </motion.div>
            );
          })}
        </div>
      </div>

      {/* Steps */}
      <div className="px-4 pb-6">
        <h2 className="text-lg font-display font-bold text-primary mb-4">Instructions</h2>
        <div className="bg-card rounded-xl p-5 border border-white/5">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={prefersReduced ? {} : { opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={prefersReduced ? {} : { opacity: 0, x: -30 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col items-center text-center"
            >
              <div className="w-12 h-12 rounded-full bg-gold/20 flex items-center justify-center mb-3">
                <StepIcon size={22} className="text-gold" />
              </div>
              <span className="text-xs text-secondary mb-1">
                Step {currentStep + 1} of {cocktail.steps.length}
              </span>
              <p className="text-primary text-sm leading-relaxed mb-4">{step.instruction}</p>

              {step.duration && !timerActive && timeLeft === 0 && (
                <button
                  onClick={() => startTimer(step.duration)}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-teal/20 text-teal text-xs font-medium"
                >
                  <Timer size={14} />
                  Start Timer ({step.duration >= 60 ? `${Math.floor(step.duration / 60)}m ${step.duration % 60}s` : `${step.duration}s`})
                </button>
              )}
              {timerActive && (
                <div className="flex flex-col items-center">
                  <div className="relative w-16 h-16">
                    <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                      <circle cx="18" cy="18" r="16" fill="none" stroke="#1A2B42" strokeWidth="2" />
                      <circle
                        cx="18" cy="18" r="16" fill="none" stroke="#4ECDC4" strokeWidth="2"
                        strokeDasharray={100}
                        strokeDashoffset={100 - (timeLeft / step.duration) * 100}
                        strokeLinecap="round"
                      />
                    </svg>
                    <span className="absolute inset-0 flex items-center justify-center text-teal text-sm font-bold">
                      {timeLeft >= 60 ? `${Math.floor(timeLeft / 60)}:${String(timeLeft % 60).padStart(2, '0')}` : timeLeft}
                    </span>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          <div className="flex items-center justify-between mt-5 pt-4 border-t border-white/5">
            <button
              onClick={() => { setCurrentStep((s) => s - 1); setTimerActive(false); setTimeLeft(0); }}
              disabled={currentStep === 0}
              className="flex items-center gap-1 text-secondary text-sm disabled:opacity-30"
              aria-label="Previous step"
            >
              <ChevronLeft size={16} /> Prev
            </button>
            <div className="flex gap-1">
              {cocktail.steps.map((_, i) => (
                <div
                  key={i}
                  className={`w-1.5 h-1.5 rounded-full ${i === currentStep ? 'bg-gold' : 'bg-white/20'}`}
                />
              ))}
            </div>
            <button
              onClick={() => { setCurrentStep((s) => s + 1); setTimerActive(false); setTimeLeft(0); }}
              disabled={currentStep === cocktail.steps.length - 1}
              className="flex items-center gap-1 text-secondary text-sm disabled:opacity-30"
              aria-label="Next step"
            >
              Next <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
