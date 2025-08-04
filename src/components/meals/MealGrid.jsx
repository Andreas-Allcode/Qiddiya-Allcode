
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Utensils, Calendar, Star, Edit, Tag, Leaf, Drumstick, Vegan } from 'lucide-react';
import { useLanguage } from '@/components/LanguageProvider';
import { useDarkMode } from '@/components/DarkModeProvider';
import { useTranslations } from '@/components/translations';

const MealCard = ({ meal, onEdit, userRole, index }) => {
  const { language } = useLanguage();
  const { isDarkMode } = useDarkMode();
  const { t } = useTranslations(language);

  const categoryIcons = {
    vegetarian: <Leaf className="w-4 h-4 text-green-500" />,
    non_vegetarian: <Drumstick className="w-4 h-4 text-red-500" />,
    vegan: <Vegan className="w-4 h-4 text-emerald-500" />,
    halal: <span className="text-xs font-bold text-teal-500">H</span>,
  };

  const mealTypeColors = {
    breakfast: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
    lunch: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
    dinner: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200',
    snack: 'bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="h-full"
    >
      <Card className={`flex flex-col h-full transition-all duration-300 ${isDarkMode ? 'bg-slate-800/90 border-slate-700 hover:border-orange-500' : 'bg-white/80 border-0 shadow-lg hover:shadow-xl'}`}>
        <CardHeader>
          <div className="flex justify-between items-start gap-2">
            <div>
              <Badge className={`${mealTypeColors[meal.meal_type]} mb-2`}>{t(meal.meal_type)}</Badge>
              <CardTitle className={`text-lg font-bold ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>{meal.meal_name}</CardTitle>
            </div>
            {meal.chef_special && (
              <Badge variant="destructive" className="flex items-center gap-1 bg-amber-500 text-white dark:bg-amber-600">
                <Star className="w-3 h-3" />
                {t('chefSpecial')}
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="flex-grow space-y-3">
          <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>{meal.description}</p>
          <div className="flex items-center gap-2 text-sm">
            {categoryIcons[meal.category]}
            <span className={isDarkMode ? 'text-slate-300' : 'text-slate-700'}>{t(meal.category)}</span>
          </div>
          {meal.calories && (
             <div className="flex items-center gap-2 text-sm">
                <Tag className="w-4 h-4 text-purple-500" />
                <span className={isDarkMode ? 'text-slate-300' : 'text-slate-700'}>{meal.calories} {t('calories')}</span>
            </div>
          )}
        </CardContent>
        <CardFooter className="flex justify-end items-center pt-4 border-t border-slate-200 dark:border-slate-700">
            {userRole === 'administrator' && (
              <Button variant="ghost" size="icon" onClick={() => onEdit(meal)}>
                <Edit className={`w-4 h-4 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`} />
              </Button>
            )}
        </CardFooter>
      </Card>
    </motion.div>
  );
};

export default function MealGrid({ meals, isLoading, onEdit, userRole }) {
  const { language } = useLanguage();
  const { t } = useTranslations(language);

  if (isLoading) {
    return <div className="text-center">{t('loading')}</div>;
  }

  if (meals.length === 0) {
    return (
      <div className="text-center py-12">
        <Utensils className="mx-auto h-12 w-12 text-slate-400" />
        <h3 className="mt-2 text-sm font-semibold text-slate-900 dark:text-slate-100">{t('noMealsFound')}</h3>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{t('tryAdjustingFilters')}</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      <AnimatePresence>
        {meals.map((meal, index) => (
          <MealCard 
            key={meal.id} 
            meal={meal} 
            onEdit={onEdit} 
            userRole={userRole}
            index={index}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}
