import React from 'react';

interface CategoryFilterBarProps {
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  landmarkCounts?: Record<string, number>;
}

export const CATEGORY_OPTIONS = [
  { id: 'all', label: '전체 명소', emoji: '📍' },
  { id: 'nature', label: '명산 · 자연유산', emoji: '🏔️' },
  { id: 'heritage', label: '역사 유적지', emoji: '🏛️' },
  { id: 'landmark', label: '대표 건축물', emoji: '🗼' },
  { id: 'city_coast', label: '도시 · 해안', emoji: '🏙️' },
];

export const CategoryFilterBar: React.FC<CategoryFilterBarProps> = ({
  selectedCategory,
  onSelectCategory,
  landmarkCounts,
}) => {
  return (
    <div className="bg-slate-100 border-t-2 border-slate-300 p-2 flex items-center gap-1.5 overflow-x-auto scrollbar-none whitespace-nowrap text-xs select-none">
      {CATEGORY_OPTIONS.map((cat) => {
        const isSelected = selectedCategory === cat.id;
        const count = landmarkCounts ? landmarkCounts[cat.id] : undefined;

        return (
          <button
            key={cat.id}
            onClick={() => onSelectCategory(cat.id)}
            className={`px-3 py-1.5 text-xs font-black transition-all cursor-pointer shrink-0 border border-slate-300 flex items-center gap-1.5 active:scale-95 ${
              isSelected
                ? 'bg-blue-600 text-white border-blue-700 shadow-sm'
                : 'bg-white text-slate-700 hover:bg-slate-200 hover:text-slate-900'
            }`}
          >
            <span>{cat.emoji}</span>
            <span>{cat.label}</span>
            {count !== undefined && count > 0 && (
              <span className={`text-[10px] font-mono px-1.5 py-0.2 ${isSelected ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-800'}`}>
                {count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};
