import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Filter } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { useTranslations } from "@/components/translations";

export default function MaintenanceFilters({ filters, onFiltersChange }) {
  const { language } = useLanguage();
  const { t } = useTranslations(language);

  const handleFilterChange = (key, value) => {
    onFiltersChange(prev => ({ ...prev, [key]: value }));
  };

  const statuses = ["submitted", "acknowledged", "in_progress", "completed", "escalated", "cancelled"];
  const categories = ["laundry", "food", "security", "cleaning", "electrical", "plumbing", "air_conditioning", "furniture", "general"];
  const priorities = ["low", "medium", "high", "urgent"];

  return (
    <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
      <CardContent className="p-4">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-500" />
            <span className="text-sm font-medium text-slate-700">{t('filters')}:</span>
          </div>
          
          <Select value={filters.status} onValueChange={(value) => handleFilterChange("status", value)}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder={t('status')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('all')} {t('status')}</SelectItem>
              {statuses.map(s => <SelectItem key={s} value={s} className="capitalize">{t(s)}</SelectItem>)}
            </SelectContent>
          </Select>

          <Select value={filters.category} onValueChange={(value) => handleFilterChange("category", value)}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder={t('category')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('all')} {t('category')}</SelectItem>
               {categories.map(c => <SelectItem key={c} value={c} className="capitalize">{t(c)}</SelectItem>)}
            </SelectContent>
          </Select>

          <Select value={filters.priority} onValueChange={(value) => handleFilterChange("priority", value)}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder={t('priority')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('all')} {t('priority')}</SelectItem>
               {priorities.map(p => <SelectItem key={p} value={p} className="capitalize">{t(p)}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </CardContent>
    </Card>
  );
}