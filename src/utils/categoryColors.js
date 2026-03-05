// ─── Single source of truth for spirit category colors ───
// Previously duplicated in BottleResult, IngredientShelf, CocktailList, CategoryFilter

export const categoryColors = {
  whiskey: 'text-spirit-whiskey',
  bourbon: 'text-spirit-whiskey',
  scotch: 'text-spirit-whiskey',
  gin: 'text-spirit-gin',
  rum: 'text-spirit-rum',
  vodka: 'text-spirit-vodka',
  tequila: 'text-spirit-tequila',
  mezcal: 'text-spirit-mezcal',
  brandy: 'text-spirit-whiskey',
  cognac: 'text-spirit-whiskey',
  vermouth: 'text-spirit-vermouth',
  amaro: 'text-spirit-vermouth',
  bitters: 'text-spirit-bitters',
  liqueur: 'text-spirit-liqueur',
  wine: 'text-spirit-vermouth',
  champagne: 'text-gold',
  beer: 'text-spirit-whiskey',
  other: 'text-secondary',
};

export const categoryBgColors = {
  whiskey: 'bg-spirit-whiskey/20',
  bourbon: 'bg-spirit-whiskey/20',
  scotch: 'bg-spirit-whiskey/20',
  gin: 'bg-spirit-gin/20',
  rum: 'bg-spirit-rum/20',
  vodka: 'bg-spirit-vodka/20',
  tequila: 'bg-spirit-tequila/20',
  mezcal: 'bg-spirit-mezcal/20',
  brandy: 'bg-spirit-whiskey/20',
  cognac: 'bg-spirit-whiskey/20',
  vermouth: 'bg-spirit-vermouth/20',
  amaro: 'bg-spirit-vermouth/20',
  bitters: 'bg-spirit-bitters/20',
  liqueur: 'bg-spirit-liqueur/20',
  wine: 'bg-spirit-vermouth/20',
  champagne: 'bg-gold/20',
  beer: 'bg-spirit-whiskey/20',
  other: 'bg-secondary/20',
};

// For gradient hero backgrounds in CocktailDetail
export const categoryGradients = {
  whiskey: 'from-spirit-whiskey/30 to-navy',
  bourbon: 'from-spirit-whiskey/30 to-navy',
  scotch: 'from-spirit-whiskey/30 to-navy',
  gin: 'from-spirit-gin/30 to-navy',
  rum: 'from-spirit-rum/30 to-navy',
  vodka: 'from-spirit-vodka/30 to-navy',
  tequila: 'from-spirit-tequila/30 to-navy',
  mezcal: 'from-spirit-mezcal/30 to-navy',
  brandy: 'from-spirit-whiskey/30 to-navy',
  cognac: 'from-spirit-whiskey/30 to-navy',
  vermouth: 'from-spirit-vermouth/30 to-navy',
  amaro: 'from-spirit-vermouth/30 to-navy',
  bitters: 'from-spirit-bitters/30 to-navy',
  liqueur: 'from-spirit-liqueur/30 to-navy',
  wine: 'from-spirit-vermouth/30 to-navy',
  champagne: 'from-gold/30 to-navy',
  beer: 'from-spirit-whiskey/30 to-navy',
  other: 'from-secondary/30 to-navy',
};

// DIY recipe category colors
export const diyColors = {
  syrup: 'text-amber-400',
  juice: 'text-lime-400',
  extract: 'text-orange-400',
  infusion: 'text-purple-400',
  other: 'text-teal',
};

// Tier badge styles
export const tierStyles = {
  beginner: { text: 'Beginner', className: 'bg-green-500/20 text-green-400' },
  classic: { text: 'Classic', className: 'bg-gold/20 text-gold' },
  advanced: { text: 'Advanced', className: 'bg-red-500/20 text-red-400' },
  competition: { text: 'Competition', className: 'bg-purple-500/20 text-purple-400' },
};
