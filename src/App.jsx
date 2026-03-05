import React, { useState, useMemo, useCallback } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Search, X } from 'lucide-react';
import Scanner from './components/Scanner';
import BottleResult from './components/BottleResult';
import IngredientShelf from './components/IngredientShelf';
import CocktailList from './components/CocktailList';
import CocktailDetail from './components/CocktailDetail';
import DIYRecipeDetail from './components/DIYRecipeDetail';
import CategoryFilter from './components/CategoryFilter';
import BottomNav from './components/shared/BottomNav';
import ToastContainer from './components/shared/Toast';
import ErrorBoundary from './components/shared/ErrorBoundary';
import { useBar } from './context/BarContext';
import { useFavorites } from './context/FavoritesContext';
import { useToast } from './context/ToastContext';
import { fullCocktailDatabase, findMatchingCocktails, findAlmostThere, getFullCategories, searchCocktails } from './data/index';
import { getDiyRecipesByCategory, diyCategories } from './data/diyRecipes';

export default function App() {
  const { bottles, addBottle, clearShelf } = useBar();
  const { favorites, toggleFavorite, isFavorite } = useFavorites();
  const { showToast } = useToast();
  const prefersReduced = useReducedMotion();

  const [activeTab, setActiveTab] = useState('scanner');
  const [selectedCocktail, setSelectedCocktail] = useState(null);
  const [selectedDIY, setSelectedDIY] = useState(null);
  const [scanResult, setScanResult] = useState(null);
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterTier, setFilterTier] = useState('all');
  const [diyFilter, setDiyFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const handleBottlesIdentified = useCallback((newBottles) => {
    setScanResult(newBottles);
  }, []);

  const handleAddToBar = useCallback((bottle) => {
    addBottle(bottle);
    setScanResult((prev) => prev?.filter((b) => b.name !== bottle.name) || null);
    showToast(`${bottle.name} added to your bar!`, 'success');
  }, [addBottle, showToast]);

  const handleDismissResult = useCallback((bottleName) => {
    setScanResult((prev) => {
      const next = prev?.filter((b) => b.name !== bottleName) || null;
      return next?.length ? next : null;
    });
  }, []);

  const handleClearShelf = useCallback(() => {
    clearShelf();
    showToast('Bar cleared', 'info');
  }, [clearShelf, showToast]);

  const matchedCocktails = useMemo(
    () => findMatchingCocktails(bottles),
    [bottles]
  );

  const almostThereCocktails = useMemo(
    () => findAlmostThere(bottles),
    [bottles]
  );

  const allCategories = useMemo(() => getFullCategories(), []);

  const filteredCocktails = useMemo(() => {
    // If searching, use search results
    if (searchQuery.trim()) {
      let results = searchCocktails(searchQuery.trim());
      if (filterTier !== 'all') {
        results = filterTier === 'classic'
          ? results.filter((c) => !c.tier || c.tier === 'classic')
          : results.filter((c) => c.tier === filterTier);
      }
      return results;
    }

    let result = fullCocktailDatabase;
    if (filterCategory !== 'all') {
      result = result.filter((c) => c.category === filterCategory);
    }
    if (filterTier !== 'all') {
      result = filterTier === 'classic'
        ? result.filter((c) => !c.tier || c.tier === 'classic')
        : result.filter((c) => c.tier === filterTier);
    }
    return result;
  }, [filterCategory, filterTier, searchQuery]);

  const favoriteCocktails = useMemo(
    () => fullCocktailDatabase.filter((c) => favorites.includes(c.id)),
    [favorites]
  );

  const filteredDIY = useMemo(
    () => getDiyRecipesByCategory(diyFilter === 'all' ? null : diyFilter),
    [diyFilter]
  );

  // DIY Recipe Detail view
  if (selectedDIY) {
    return (
      <ErrorBoundary>
        <div className="min-h-screen bg-navy">
          <DIYRecipeDetail
            recipe={selectedDIY}
            onBack={() => setSelectedDIY(null)}
            onSelectCocktail={(cocktail) => {
              setSelectedDIY(null);
              setSelectedCocktail(cocktail);
            }}
            cocktailDatabase={fullCocktailDatabase}
          />
          <ToastContainer />
        </div>
      </ErrorBoundary>
    );
  }

  // Cocktail Detail view
  if (selectedCocktail) {
    return (
      <ErrorBoundary>
        <div className="min-h-screen bg-navy">
          <CocktailDetail
            cocktail={selectedCocktail}
            onBack={() => setSelectedCocktail(null)}
            isFavorite={isFavorite(selectedCocktail.id)}
            onToggleFavorite={toggleFavorite}
            onSelectDIY={(diy) => {
              setSelectedCocktail(null);
              setSelectedDIY(diy);
            }}
          />
          <ToastContainer />
        </div>
      </ErrorBoundary>
    );
  }

  const tierOptions = ['all', 'beginner', 'classic', 'advanced', 'competition'];

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-navy pb-20">
        <a href="#main-content" className="skip-to-content">Skip to content</a>
        <main id="main-content" className="max-w-lg mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={prefersReduced ? {} : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? {} : { opacity: 0, y: -8 }}
              transition={{ duration: 0.15 }}
            >
              {activeTab === 'scanner' && (
                <>
                  <Scanner onBottlesIdentified={handleBottlesIdentified} />
                  <AnimatePresence>
                    {scanResult && scanResult.length > 0 && (
                      <div className="px-4 space-y-4 pb-6">
                        <h3 className="text-sm font-medium text-secondary">
                          Found {scanResult.length} bottle{scanResult.length > 1 ? 's' : ''}
                        </h3>
                        {scanResult.map((bottle, i) => (
                          <BottleResult
                            key={bottle.name + i}
                            bottle={bottle}
                            onAddToBar={handleAddToBar}
                            onDismiss={() => handleDismissResult(bottle.name)}
                          />
                        ))}
                      </div>
                    )}
                  </AnimatePresence>
                </>
              )}

              {activeTab === 'bar' && (
                <>
                  <IngredientShelf
                    bottles={bottles}
                    onBottleSelect={(bottle) => {
                      setActiveTab('cocktails');
                      setFilterCategory(bottle.category);
                    }}
                    onClearShelf={handleClearShelf}
                  />
                  {bottles.length > 0 && (
                    <CocktailList
                      cocktails={matchedCocktails}
                      almostThere={almostThereCocktails}
                      onSelectCocktail={setSelectedCocktail}
                      title="Cocktails You Can Make"
                    />
                  )}
                </>
              )}

              {activeTab === 'cocktails' && (
                <>
                  <div className="pt-6 pb-3">
                    <h2 className="text-xl font-display font-bold text-primary px-4 mb-3">Browse Cocktails</h2>

                    {/* Search bar */}
                    <div className="px-4 mb-3">
                      <div className="relative">
                        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary" />
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Search cocktails..."
                          className="w-full bg-card border border-white/10 rounded-xl pl-9 pr-9 py-2.5 text-sm text-primary placeholder:text-secondary/50 focus:outline-none focus:border-gold/50"
                        />
                        {searchQuery && (
                          <button
                            onClick={() => setSearchQuery('')}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-secondary hover:text-primary"
                            aria-label="Clear search"
                          >
                            <X size={14} />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Tier filter */}
                    <div className="flex gap-2 px-4 mb-3 overflow-x-auto pb-1" style={{ WebkitOverflowScrolling: 'touch' }}>
                      {tierOptions.map((tier) => (
                        <button
                          key={tier}
                          onClick={() => setFilterTier(tier)}
                          className={`shrink-0 px-3 py-1 rounded-full text-xs font-medium border transition-colors capitalize ${
                            filterTier === tier
                              ? tier === 'beginner' ? 'bg-green-500/20 text-green-400 border-green-500'
                                : tier === 'advanced' ? 'bg-red-500/20 text-red-400 border-red-500'
                                : tier === 'competition' ? 'bg-purple-500/20 text-purple-400 border-purple-500'
                                : 'bg-gold/20 text-gold border-gold'
                              : 'bg-card text-secondary border-white/10'
                          }`}
                        >
                          {tier}
                        </button>
                      ))}
                    </div>

                    {/* Category filter (hide when searching) */}
                    {!searchQuery.trim() && (
                      <CategoryFilter
                        selectedCategory={filterCategory}
                        onSelectCategory={setFilterCategory}
                        categories={allCategories}
                      />
                    )}
                  </div>
                  <CocktailList
                    cocktails={filteredCocktails}
                    almostThere={[]}
                    onSelectCocktail={setSelectedCocktail}
                    title={searchQuery.trim()
                      ? `Results for "${searchQuery}" (${filteredCocktails.length})`
                      : filterCategory === 'all' && filterTier === 'all'
                        ? `All Cocktails (${filteredCocktails.length})`
                        : `${filterTier !== 'all' ? filterTier + ' ' : ''}${filterCategory !== 'all' ? filterCategory : 'cocktails'} (${filteredCocktails.length})`}
                  />
                </>
              )}

              {activeTab === 'diy' && (
                <div className="pt-6">
                  <h2 className="text-xl font-display font-bold text-primary px-4 mb-3">DIY Recipes</h2>
                  <p className="text-secondary text-sm px-4 mb-4">
                    Syrups, super juices, extracts, and infusions to level up your cocktails
                  </p>

                  {/* DIY category filter */}
                  <div className="flex gap-2 px-4 mb-4 overflow-x-auto pb-1" style={{ WebkitOverflowScrolling: 'touch' }}>
                    {['all', ...diyCategories].map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setDiyFilter(cat)}
                        className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors capitalize ${
                          diyFilter === cat
                            ? 'bg-amber-500/20 text-amber-400 border-amber-500'
                            : 'bg-card text-secondary border-white/10'
                        }`}
                      >
                        {cat === 'juice' ? 'Super Juice' : cat}
                      </button>
                    ))}
                  </div>

                  {/* DIY recipe cards */}
                  <div className="px-4 space-y-3 pb-6">
                    {filteredDIY.map((recipe) => (
                      <button
                        key={recipe.id}
                        onClick={() => setSelectedDIY(recipe)}
                        className="w-full bg-card rounded-xl p-4 text-left border border-white/5 active:scale-[0.98] transition-transform"
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="text-sm font-semibold text-primary">{recipe.name}</h3>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium capitalize ${
                            recipe.difficulty === 'easy' ? 'bg-green-500/20 text-green-400'
                              : recipe.difficulty === 'medium' ? 'bg-gold/20 text-gold'
                              : 'bg-red-500/20 text-red-400'
                          }`}>
                            {recipe.difficulty}
                          </span>
                        </div>
                        <p className="text-xs text-amber-400 font-medium mb-1 capitalize">
                          {recipe.category === 'juice' ? 'Super Juice' : recipe.category}
                        </p>
                        <p className="text-xs text-secondary line-clamp-1">{recipe.description}</p>
                        <div className="flex gap-3 mt-2 text-[10px] text-secondary/60">
                          {recipe.shelfLife && <span>{recipe.shelfLife}</span>}
                          {recipe.usedIn?.length > 0 && (
                            <span>Used in {recipe.usedIn.length} cocktail{recipe.usedIn.length > 1 ? 's' : ''}</span>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'favorites' && (
                <CocktailList
                  cocktails={favoriteCocktails}
                  almostThere={[]}
                  onSelectCocktail={setSelectedCocktail}
                  title="Favorites"
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
        <ToastContainer />
      </div>
    </ErrorBoundary>
  );
}
