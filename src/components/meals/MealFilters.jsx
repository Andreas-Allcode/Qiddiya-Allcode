import React from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useLanguage } from '@/components/LanguageProvider';
import { useDarkMode } from '@/components/DarkModeProvider';
import { useTranslations } from '@/components/translations';

export default function MealFilters({ filters, onFiltersChange }) {
  const { language } = useLanguage();
  const { isDarkMode } = useDarkMode();
  const { t } = useTranslations(language);

  const handleFilterChange = (key, value) => {
    onFiltersChange(prev => ({ ...prev, [key]: value }));
  };

  const mealTypes = ["all", "breakfast", "lunch", "dinner", "snack"];
  const categories = ["all", "vegetarian", "non_vegetarian", "vegan", "halal"];
  const availability = ["all", "true", "false"];

  return (
    <div className="flex flex-wrap gap-4 mb-6">
      <div className="flex-grow md:flex-grow-0">
        <Select value={filters.meal_type} onValueChange={(value) => handleFilterChange('meal_type', value)}>
          <SelectTrigger className={`w-full md:w-[180px] ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white/90 border-0 shadow-md'}`}>
            <SelectValue placeholder={t('mealType')} />
          </SelectTrigger>
          <SelectContent>
            {mealTypes.map(type => <SelectItem key={type} value={type}>{t(type)}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <div className="flex-grow md:flex-grow-0">
        <Select value={filters.category} onValueChange={(value) => handleFilterChange('category', value)}>
          <SelectTrigger className={`w-full md:w-[180px] ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white/90 border-0 shadow-md'}`}>
            <SelectValue placeholder={t('category')} />
          </SelectTrigger>
          <SelectContent>
            {categories.map(cat => <SelectItem key={cat} value={cat}>{t(cat)}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
       <div className="flex-grow md:flex-grow-0">
        <Select value={filters.available} onValueChange={(value) => handleFilterChange('available', value)}>
          <SelectTrigger className={`w-full md:w-[180px] ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white/90 border-0 shadow-md'}`}>
            <SelectValue placeholder={t('status')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('all')}</SelectItem>
            <SelectItem value="true">{t('available')}</SelectItem>
            <SelectItem value="false">{t('unavailable')}</SelectItem> {/* Assuming 'unavailable' exists in translations */}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}