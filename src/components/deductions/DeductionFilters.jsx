
import React from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useLanguage } from "@/components/LanguageProvider";
import { useTranslations } from "@/components/translations";

export default function DeductionFilters({ filters, onFiltersChange }) {
  const { language } = useLanguage();
  const { t } = useTranslations(language);

  const handleFilterChange = (key, value) => {
    onFiltersChange(prev => ({ ...prev, [key]: value }));
  };

  const statuses = ["all", "pending", "processed", "cancelled"];
  
  const months = Array.from({ length: 49 }, (_, i) => { // 24 past + current + 24 future
    const d = new Date();
    d.setDate(1); // Set to first day to avoid month-end issues
    d.setMonth(d.getMonth() - 24 + i);
    return {
      // Value format: "YYYY-M", e.g., "2025-7" for July 2025 (1-indexed)
      value: `${d.getFullYear()}-${d.getMonth() + 1}`, // Corrected to be 1-indexed
      label: d.toLocaleString('default', { month: 'long', year: 'numeric' })
    };
  }).reverse(); // Show most recent first

  return (
    <div className="flex flex-wrap gap-4 mb-6">
      <div className="flex-grow md:flex-grow-0">
        <Select value={filters.status} onValueChange={(value) => handleFilterChange('status', value)}>
          <SelectTrigger className="w-full md:w-[180px] bg-white/90 border-0 shadow-md">
            <SelectValue placeholder={t('status')} />
          </SelectTrigger>
          <SelectContent>
            {statuses.map(status => <SelectItem key={status} value={status}>{t(status)}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <div className="flex-grow md:flex-grow-0">
        <Select value={filters.month} onValueChange={(value) => handleFilterChange("month", value)}>
          <SelectTrigger className="w-full md:w-[180px] bg-white/90 border-0 shadow-md">
            <SelectValue placeholder={t('deductionMonth')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('all')} {t('deductionMonth')}</SelectItem>
            {months.map(m => (
              <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
