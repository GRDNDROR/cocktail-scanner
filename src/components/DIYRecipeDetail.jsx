import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft, ChevronRight, ChevronLeft, Clock, Beaker, Lightbulb,
  GlassWater, RefreshCw, Shuffle, Filter, Leaf, Hammer,
  Snowflake, Layers, Zap, Circle, Timer, Flame, Package,
} from 'lucide-react';
import { usePreferences } from '../context/PreferencesContext';
import MeasurementToggle from './shared/MeasurementToggle';

const stepIcons = {
  pour: GlassWater, stir: RefreshCw, shake: Shuffle, strain: Filter,
  garnish: Leaf, muddle: Hammer, ice: Snowflake, build: Layers,
  layer: Layers, blend: Zap, rim: Circle, flame: Flame,
  heat: Flame, wait: Timer, store: Package, smoke: Flame,
};

const categoryColors = {
  syrup: 'from-amber-500/30 to-navy',
  juice: 'from-lime-500/30 to-navy',
  extract: 'from-orange-500/30 to-navy',
  infusion: 'from-purple-500/30 to-navy',
  other: 'from-teal/30 to-navy',
};

export default function DIYRecipeDetail({ recipe, onBack, onSelectCocktail, cocktailDatabase }) {
  const prefersReduced = useReducedMotion();
  const { measureUnit } = usePreferences();
  const [currentStep, setCurrentStep] = useState(0);
  const [timerActive, setTimerActive] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);

  const step = recipe.steps[currentStep];
  const gradient = categoryColors[recipe.category] || 'from-amber-500/30 to-navy';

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

  const getDisplayAmount = (ingredient) => {
    if (measureUnit === 'ml' && ingredient.amountMl) return ingredient.amountMl;
    return ingredient.amount;
  };

  const formatDuration = (seconds) => {
    if (seconds >= 3600) return `${Math.floor(seconds / 3600)}h ${Math.floor((seconds % 3600) / 60)}m`;
    if (seconds >= 60) return `${Math.floor(seconds / 60)}m ${seconds % 60 ? seconds % 60 + 's' : ''}`;
    return `${seconds}s`;
  };

  const StepIcon = stepIcons[step?.icon] || GlassWater;

  // Find cocktails that use this recipe
  const usedInCocktails = cocktailDatabase
    ? cocktailDatabase.filter((c) => recipe.usedIn?.includes(c.id))
    : [];

  return (
    <div className="min-h-screen pb-24">
      {/* Hero */}
      <div className={`bg-gradient-to-b ${gradient} px-4 pt-4 pb-8`}>
        <div className="flex items-center justify-between mb-6">
          <button onClick={onBack} className="p-2 -ml-2 text-primary" aria-label="Go back">
            <ArrowLeft size={22} />
          </button>
          <MeasurementToggle compact />
        </div>

        <div className="flex items-center gap-2 mb-2">
          <Beaker size={20} className="text-amber-400" />
          <span className="text-xs text-amber-400 font-medium capitalize">
            {recipe.category === 'juice' ? 'Super Juice' : recipe.category}
          </span>
        </div>

        <h1 className="text-3xl font-display font-bold text-primary mb-2">{recipe.name}</h1>
        <p className="text-secondary text-sm mb-4">{recipe.description}</p>

        {/* Metadata badges */}
        <div className="flex gap-2 text-xs flex-wrap">
          <span className={`px-2.5 py-1 rounded-full ${
            recipe.difficulty === 'easy' ? 'bg-green-500/20 text-green-400'
              : recipe.difficulty === 'medium' ? 'bg-gold/20 text-gold'
              : 'bg-red-500/20 text-red-400'
          }`}>
            {recipe.difficulty}
          </span>
          {recipe.shelfLife && (
            <span className="px-2.5 py-1 rounded-full bg-white/10 text-primary flex items-center gap-1">
              <Clock size={10} />
              {recipe.shelfLife}
            </span>
          )}
          {recipe.yield && (
            <span className="px-2.5 py-1 rounded-full bg-white/10 text-primary">
              Yields: {recipe.yield}
            </span>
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
          {recipe.ingredients.map((ing, i) => (
            <motion.div
              key={i}
              initial={prefersReduced ? {} : { opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.07 }}
              className="flex justify-between items-center bg-card rounded-lg px-4 py-2.5 border border-white/5"
            >
              <div>
                <span className="text-sm text-primary">{ing.name}</span>
                {ing.note && <span className="text-xs text-secondary ml-2">({ing.note})</span>}
              </div>
              <span className="text-sm text-amber-400 font-medium">{getDisplayAmount(ing)}</span>
            </motion.div>
          ))}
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
              <div className="w-12 h-12 rounded-full bg-amber-500/20 flex items-center justify-center mb-3">
                <StepIcon size={22} className="text-amber-400" />
              </div>
              <span className="text-xs text-secondary mb-1">
                Step {currentStep + 1} of {recipe.steps.length}
              </span>
              <p className="text-primary text-sm leading-relaxed mb-4">{step.instruction}</p>

              {step.duration && !timerActive && timeLeft === 0 && (
                <button
                  onClick={() => startTimer(step.duration)}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-teal/20 text-teal text-xs font-medium"
                >
                  <Timer size={14} />
                  Start Timer ({formatDuration(step.duration)})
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
                      {timeLeft >= 3600
                        ? `${Math.floor(timeLeft / 3600)}:${String(Math.floor((timeLeft % 3600) / 60)).padStart(2, '0')}`
                        : timeLeft >= 60
                        ? `${Math.floor(timeLeft / 60)}:${String(timeLeft % 60).padStart(2, '0')}`
                        : timeLeft}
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
              {recipe.steps.map((_, i) => (
                <div
                  key={i}
                  className={`w-1.5 h-1.5 rounded-full ${i === currentStep ? 'bg-amber-400' : 'bg-white/20'}`}
                />
              ))}
            </div>
            <button
              onClick={() => { setCurrentStep((s) => s + 1); setTimerActive(false); setTimeLeft(0); }}
              disabled={currentStep === recipe.steps.length - 1}
              className="flex items-center gap-1 text-secondary text-sm disabled:opacity-30"
              aria-label="Next step"
            >
              Next <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Tips */}
      {recipe.tips && recipe.tips.length > 0 && (
        <div className="px-4 pb-6">
          <h2 className="text-lg font-display font-bold text-primary mb-3 flex items-center gap-2">
            <Lightbulb size={18} className="text-amber-400" />
            Tips
          </h2>
          <div className="space-y-2">
            {recipe.tips.map((tip, i) => (
              <div key={i} className="bg-amber-500/10 border border-amber-500/20 rounded-lg px-4 py-3 text-sm text-primary">
                {tip}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Used In Cocktails */}
      {usedInCocktails.length > 0 && (
        <div className="px-4 pb-6">
          <h2 className="text-lg font-display font-bold text-primary mb-3">Used In</h2>
          <div className="space-y-2">
            {usedInCocktails.map((cocktail) => (
              <button
                key={cocktail.id}
                onClick={() => onSelectCocktail?.(cocktail)}
                className="w-full bg-card rounded-lg px-4 py-3 text-left border border-white/5 flex items-center justify-between active:scale-[0.98] transition-transform"
              >
                <div>
                  <h4 className="text-sm font-semibold text-primary">{cocktail.name}</h4>
                  <p className="text-xs text-secondary">{cocktail.category}</p>
                </div>
                <ChevronRight size={16} className="text-secondary" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
