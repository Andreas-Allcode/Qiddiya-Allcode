import React from "react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Filter } from "lucide-react";
import { motion } from "framer-motion";
import { useLanguage } from "@/components/LanguageProvider";
import { useDarkMode } from "@/components/DarkModeProvider";
import { useTranslations } from "@/components/translations";
import { Label } from "@/components/ui/label";

function AssignmentFilters({ filters, onFiltersChange }) {
  const { language } = useLanguage();
  const { t } = useTranslations(language);
  const { isDarkMode } = useDarkMode();

  const handleFilterChange = (key, value) => {
    onFiltersChange(prevFilters => ({
      ...prevFilters,
      [key]: value,
    }));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className={`grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-lg shadow-lg ${isDarkMode ? 'bg-slate-800/90 border border-slate-700' : 'bg-white/80 border-0'}`}
    >
      <div>
        <Label htmlFor="status-filter" className={`mb-1 block ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>{t('status')}</Label>
        <Select value={filters.status} onValueChange={(val) => handleFilterChange('status', val)}>
          <SelectTrigger className={`w-full ${isDarkMode ? 'bg-slate-700 border-slate-600 text-slate-200' : 'bg-white border-gray-300 text-gray-900'}`}>
            <SelectValue placeholder={t('filterByStatus')} />
          </SelectTrigger>
          <SelectContent className={isDarkMode ? 'bg-slate-800 text-slate-200 border-slate-700' : ''}>
            <SelectItem value="all">{t('all')}</SelectItem>
            <SelectItem value="active">{t('active')}</SelectItem>
            <SelectItem value="pending">{t('pending')}</SelectItem>
            <SelectItem value="completed">{t('completed')}</SelectItem>
            <SelectItem value="cancelled">{t('cancelled')}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label htmlFor="assignment-type-filter" className={`mb-1 block ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>{t('assignmentType')}</Label>
        <Select value={filters.assignment_type} onValueChange={(val) => handleFilterChange('assignment_type', val)}>
          <SelectTrigger className={`w-full ${isDarkMode ? 'bg-slate-700 border-slate-600 text-slate-200' : 'bg-white border-gray-300 text-gray-900'}`}>
            <SelectValue placeholder={t('filterByType')} />
          </SelectTrigger>
          <SelectContent className={isDarkMode ? 'bg-slate-800 text-slate-200 border-slate-700' : ''}>
            <SelectItem value="all">{t('all')}</SelectItem>
            <SelectItem value="permanent">{t('permanent')}</SelectItem>
            <SelectItem value="temporary">{t('temporary')}</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </motion.div>
  );
}

export default AssignmentFilters;