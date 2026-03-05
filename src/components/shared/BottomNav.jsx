import React from 'react';
import { Camera, Wine, GlassWater, Heart, Beaker } from 'lucide-react';

const tabs = [
  { id: 'scanner', label: 'Scanner', Icon: Camera },
  { id: 'bar', label: 'My Bar', Icon: Wine },
  { id: 'cocktails', label: 'Cocktails', Icon: GlassWater },
  { id: 'diy', label: 'DIY', Icon: Beaker },
  { id: 'favorites', label: 'Favorites', Icon: Heart },
];

export default function BottomNav({ activeTab, onTabChange }) {
  return (
    <nav
      className="fixed bottom-0 left-0 right-0 bg-card/95 backdrop-blur-md border-t border-white/5 z-50"
      role="tablist"
      aria-label="Main navigation"
    >
      <div className="max-w-lg mx-auto flex">
        {tabs.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              onClick={() => onTabChange(id)}
              role="tab"
              aria-selected={isActive}
              aria-label={label}
              className={`flex-1 flex flex-col items-center py-3 text-[10px] transition-colors ${
                isActive ? 'text-gold' : 'text-secondary'
              }`}
            >
              <Icon size={18} className={isActive ? 'text-gold' : ''} />
              <span className="mt-0.5">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
