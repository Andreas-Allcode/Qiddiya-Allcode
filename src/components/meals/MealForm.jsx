
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Switch } from '@/components/ui/switch';
import { X, Calendar as CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import { useLanguage } from '@/components/LanguageProvider';
import { useDarkMode } from '@/components/DarkModeProvider';
import { useTranslations } from '@/components/translations';

export default function MealForm({ meal, onSubmit, onCancel }) {
  const { language } = useLanguage();
  const { isDarkMode } = useDarkMode();
  const { t } = useTranslations(language);

  const [currentMeal, setCurrentMeal] = useState({
    meal_type: 'lunch',
    meal_name: '',
    description: '',
    available_date: new Date().toISOString().split('T')[0],
    category: 'non_vegetarian',
    calories: '',
    available: true,
    chef_special: false,
  });

  useEffect(() => {
    if (meal) {
      setCurrentMeal({
        ...meal,
        calories: meal.calories?.toString() || '',
        available_date: meal.available_date || new Date().toISOString().split('T')[0]
      });
    }
  }, [meal]);

  const handleChange = (key, value) => {
    setCurrentMeal(prev => ({ ...prev, [key]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const mealData = {
      ...currentMeal,
      calories: parseInt(currentMeal.calories, 10) || null,
    };
    onSubmit(mealData);
  };
  
  const mealTypes = ["breakfast", "lunch", "dinner", "snack"];
  const categories = ["vegetarian", "non_vegetarian", "vegan", "halal"];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
      onClick={onCancel}
    >
      <motion.div
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 50, opacity: 0 }}
        className={`relative w-full max-w-2xl p-6 rounded-2xl shadow-2xl ${isDarkMode ? 'bg-slate-800' : 'bg-slate-50'}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className={`text-2xl font-bold ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>{meal ? t('editMeal') : t('createNewMeal')}</h2>
          <Button variant="ghost" size="icon" onClick={onCancel}>
            <X className="w-5 h-5 text-slate-500" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 max-h-[80vh] overflow-y-auto pr-2">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="meal_name" className={isDarkMode ? 'text-slate-300' : 'text-slate-700'}>{t('mealName')}</Label>
              <Input id="meal_name" value={currentMeal.meal_name} onChange={(e) => handleChange('meal_name', e.target.value)} required />
            </div>
            <div>
              <Label htmlFor="meal_type" className={isDarkMode ? 'text-slate-300' : 'text-slate-700'}>{t('mealType')}</Label>
              <Select value={currentMeal.meal_type} onValueChange={(value) => handleChange('meal_type', value)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{mealTypes.map(type => <SelectItem key={type} value={type}>{t(type)}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <div>
            <Label htmlFor="description" className={isDarkMode ? 'text-slate-300' : 'text-slate-700'}>{t('description')}</Label>
            <Textarea id="description" value={currentMeal.description} onChange={(e) => handleChange('description', e.target.value)} />
          </div>
          <div>
            <Label htmlFor="calories" className={isDarkMode ? 'text-slate-300' : 'text-slate-700'}>{t('calories')}</Label>
            <Input id="calories" type="number" value={currentMeal.calories} onChange={(e) => handleChange('calories', e.target.value)} />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="category" className={isDarkMode ? 'text-slate-300' : 'text-slate-700'}>{t('category')}</Label>
              <Select value={currentMeal.category} onValueChange={(value) => handleChange('category', value)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{categories.map(cat => <SelectItem key={cat} value={cat}>{t(cat)}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="available_date" className={isDarkMode ? 'text-slate-300' : 'text-slate-700'}>{t('date')}</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-start text-left font-normal">
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {currentMeal.available_date ? format(new Date(currentMeal.available_date), "PPP") : <span>{t('selectDate')}</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0"><Calendar mode="single" selected={new Date(currentMeal.available_date)} onSelect={(date) => handleChange('available_date', date.toISOString().split('T')[0])} /></PopoverContent>
              </Popover>
            </div>
          </div>
          <div className="flex items-center space-x-4 pt-4">
            <div className="flex items-center space-x-2">
                <Switch id="available" checked={currentMeal.available} onCheckedChange={(checked) => handleChange('available', checked)} />
                <Label htmlFor="available" className={isDarkMode ? 'text-slate-300' : 'text-slate-700'}>{t('available')}</Label>
            </div>
            <div className="flex items-center space-x-2">
                <Switch id="chef_special" checked={currentMeal.chef_special} onCheckedChange={(checked) => handleChange('chef_special', checked)} />
                <Label htmlFor="chef_special" className={isDarkMode ? 'text-slate-300' : 'text-slate-700'}>{t('chefSpecial')}</Label>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-6">
            <Button type="button" variant="ghost" onClick={onCancel}>{t('cancel')}</Button>
            <Button type="submit" className="bg-orange-500 hover:bg-orange-600">{meal ? t('update') : t('create')}</Button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}
