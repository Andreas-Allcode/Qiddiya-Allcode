import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Utensils, ArrowRight, Sparkles, DollarSign } from 'lucide-react';
import { useLanguage } from '@/components/LanguageProvider';
import { useDarkMode } from '@/components/DarkModeProvider';
import { useTranslations } from '@/components/translations';

export default function TodaysMeals({ meals, isLoading }) {
  const { language } = useLanguage();
  const { isDarkMode } = useDarkMode();
  const { t } = useTranslations(language);

  if (isLoading) {
    return <Skeleton className="h-96" />;
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
      <Card className={`h-full flex flex-col ${isDarkMode ? 'bg-slate-800/90 border-slate-700' : 'bg-white/90 border-0 shadow-xl'}`}>
        <CardHeader>
          <CardTitle className={`flex items-center gap-3 ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>
            <Sparkles className="w-6 h-6 text-yellow-400" />
            <span className="text-xl font-bold">{t('todaysSpecials')}</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-grow">
          {meals.length > 0 ? (
            <ul className="space-y-4">
              {meals.map(meal => (
                <li key={meal.id} className={`p-3 rounded-lg ${isDarkMode ? 'bg-slate-800' : 'bg-slate-50'}`}>
                  <div className="flex justify-between items-center">
                    <p className={`font-semibold ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>{meal.meal_name}</p>
                    <div className="flex items-center font-bold text-green-500">
                      <DollarSign className="w-4 h-4" />
                      <span>{meal.price}</span>
                    </div>
                  </div>
                  <p className={`text-sm mt-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{t(meal.meal_type)}</p>
                </li>
              ))}
            </ul>
          ) : (
            <div className="text-center py-10">
              <Utensils className="w-12 h-12 mx-auto text-slate-400" />
              <p className={`mt-4 font-semibold ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>{t('noSpecialsToday')}</p>
            </div>
          )}
        </CardContent>
        <div className="p-4 mt-auto">
          <Button asChild className="w-full bg-green-500 hover:bg-green-600">
            <Link to={createPageUrl('Meals')}>
              {t('viewFullMenu')}
              <ArrowRight className="w-4 h-4 ml-2" />
            </Link>
          </Button>
        </div>
      </Card>
    </motion.div>
  );
}