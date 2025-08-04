
import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Filter } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { useTranslations } from "@/components/translations";

export default function RoomFilters({ filters, onFiltersChange }) {
  const { language } = useLanguage();
  const { t } = useTranslations(language);

  const handleFilterChange = (key, value) => {
    onFiltersChange(prev => ({ ...prev, [key]: value }));
  };

  return (
    <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
      <CardContent className="p-4">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-500" />
            <span className="text-sm font-medium text-slate-700">{t('filters')}:</span>
          </div>
          
          <Select value={filters.status} onValueChange={(value) => handleFilterChange("status", value)}>
            <SelectTrigger className="w-36">
              <SelectValue placeholder={t('status')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('all')} {t('status')}</SelectItem>
              <SelectItem value="available">{t('available')}</SelectItem>
              <SelectItem value="occupied">{t('occupied')}</SelectItem>
              <SelectItem value="maintenance">{t('maintenance')}</SelectItem>
              <SelectItem value="reserved">{t('reserved')}</SelectItem>
            </SelectContent>
          </Select>

          <Select value={filters.room_type} onValueChange={(value) => handleFilterChange("room_type", value)}>
            <SelectTrigger className="w-36">
              <SelectValue placeholder={t('roomType')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('all')} {t('roomType')}</SelectItem>
              <SelectItem value="single">{t('single')}</SelectItem>
              <SelectItem value="double">{t('double')}</SelectItem>
              <SelectItem value="triple">{t('triple')}</SelectItem>
              <SelectItem value="quad">{t('quad')}</SelectItem>
              <SelectItem value="suite">{t('suite')}</SelectItem>
            </SelectContent>
          </Select>

          <Select value={filters.gender_restriction} onValueChange={(value) => handleFilterChange("gender_restriction", value)}>
            <SelectTrigger className="w-36">
              <SelectValue placeholder={t('gender')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('all')} {t('gender')}</SelectItem>
              <SelectItem value="male">{t('male')}</SelectItem>
              <SelectItem value="female">{t('female')}</SelectItem>
              <SelectItem value="mixed">{t('mixed')}</SelectItem>
            </SelectContent>
          </Select>

          <Select value={filters.room_quality?.toString() || "all"} onValueChange={(value) => handleFilterChange("room_quality", value === "all" ? "all" : parseInt(value))}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder={t('roomQuality')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('all')} {t('roomQuality')}</SelectItem>
              <SelectItem value="1">{t('quality')} 1</SelectItem>
              <SelectItem value="2">{t('quality')} 2</SelectItem>
              <SelectItem value="3">{t('quality')} 3</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardContent>
    </Card>
  );
}
