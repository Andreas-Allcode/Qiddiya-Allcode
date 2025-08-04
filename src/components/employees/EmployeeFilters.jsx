import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Filter } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { useTranslations } from "@/components/translations";

export default function EmployeeFilters({ filters, onFiltersChange }) {
  const { language } = useLanguage();
  const { t } = useTranslations(language);

  const handleFilterChange = (key, value) => {
    onFiltersChange(prev => ({ ...prev, [key]: value }));
  };

  const departments = ["IT", "HR", "Finance", "Operations", "Marketing", "Engineering", "Administration", "Security", "Maintenance"];

  return (
    <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
      <CardContent className="p-4">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-500" />
            <span className="text-sm font-medium text-slate-700">{t('filters')}:</span>
          </div>
          
          <Select value={filters.housing_status} onValueChange={(value) => handleFilterChange("housing_status", value)}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder={t('housingStatus')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('all')} {t('status')}</SelectItem>
              <SelectItem value="assigned">{t('assigned')}</SelectItem>
              <SelectItem value="pending">{t('pending')}</SelectItem>
              <SelectItem value="not_required">{t('notRequired')}</SelectItem>
            </SelectContent>
          </Select>

          <Select value={filters.job_grade} onValueChange={(value) => handleFilterChange("job_grade", value)}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder={t('jobGrade')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('all')} {t('jobGrade')}</SelectItem>
              {Array.from({length: 10}, (_, i) => i + 1).map(grade => (
                <SelectItem key={grade} value={`grade_${grade}`}>{t(`grade_${grade}`)}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={filters.gender} onValueChange={(value) => handleFilterChange("gender", value)}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder={t('gender')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('all')} {t('gender')}</SelectItem>
              <SelectItem value="male">{t('male')}</SelectItem>
              <SelectItem value="female">{t('female')}</SelectItem>
            </SelectContent>
          </Select>

          <Select value={filters.department} onValueChange={(value) => handleFilterChange("department", value)}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder={t('department')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('all')} {t('department')}</SelectItem>
              {departments.map(dep => <SelectItem key={dep} value={dep}>{t(dep)}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </CardContent>
    </Card>
  );
}