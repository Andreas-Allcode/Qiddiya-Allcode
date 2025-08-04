import React from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useLanguage } from '@/components/LanguageProvider';
import { useDarkMode } from '@/components/DarkModeProvider';
import { useTranslations } from '@/components/translations';

export default function TransportationFilters({ filters, onFiltersChange }) {
  const { language } = useLanguage();
  const { isDarkMode } = useDarkMode();
  const { t } = useTranslations(language);

  const handleFilterChange = (key, value) => {
    onFiltersChange(prev => ({ ...prev, [key]: value }));
  };

  const vehicleTypes = ["all", "bus", "van", "car", "shuttle"];
  const statusOptions = ["all", "true", "false"];

  return (
    <div className="flex flex-wrap gap-4 mb-6">
      <div className="flex-grow md:flex-grow-0">
        <Select value={filters.vehicle_type} onValueChange={(value) => handleFilterChange('vehicle_type', value)}>
          <SelectTrigger className={`w-full md:w-[180px] ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white/90 border-0 shadow-md'}`}>
            <SelectValue placeholder={t('vehicleType')} />
          </SelectTrigger>
          <SelectContent>
            {vehicleTypes.map(type => <SelectItem key={type} value={type}>{t(type)}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <div className="flex-grow md:flex-grow-0">
        <Select value={filters.active} onValueChange={(value) => handleFilterChange('active', value)}>
          <SelectTrigger className={`w-full md:w-[180px] ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white/90 border-0 shadow-md'}`}>
            <SelectValue placeholder={t('status')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('all')}</SelectItem>
            <SelectItem value="true">{t('active')}</SelectItem>
            <SelectItem value="false">{t('inactive')}</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}