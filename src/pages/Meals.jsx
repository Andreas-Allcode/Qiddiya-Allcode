
import React, { useState, useEffect, useCallback } from "react";
import { Meal, User } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Utensils, 
  Plus, 
  Search, 
  Calendar,
  DollarSign,
  Clock,
  Star,
  Upload // Add Upload import
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import MealGrid from "../components/meals/MealGrid";
import MealForm from "../components/meals/MealForm";
import MealFilters from "../components/meals/MealFilters";
import { useLanguage } from "@/components/LanguageProvider";
import { useDarkMode } from "@/components/DarkModeProvider";
import { useTranslations } from "@/components/translations";
import ExcelImporter from "../components/shared/ExcelImporter"; // Import ExcelImporter

export default function Meals() {
  const { language } = useLanguage();
  const { t } = useTranslations(language);
  const { isDarkMode } = useDarkMode();

  const [meals, setMeals] = useState([]);
  const [filteredMeals, setFilteredMeals] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingMeal, setEditingMeal] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [userRole, setUserRole] = useState(null);
  const [filters, setFilters] = useState({
    meal_type: "all",
    category: "all",
    available: "all"
  });
  const [showImporter, setShowImporter] = useState(false); // New state for Excel Importer

  const loadMeals = useCallback(async () => {
    setIsLoading(true);
    try {
      const user = await User.me();
      setUserRole(user?.app_role || null);
      const data = await Meal.list('-available_date');
      setMeals(data);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMeals();
  }, [loadMeals]);

  useEffect(() => {
    applyFilters();
  }, [meals, searchTerm, filters]);

  const applyFilters = () => {
    let filtered = meals;

    if (searchTerm) {
      filtered = filtered.filter(meal => 
        meal.meal_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        meal.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== "all") {
        if (key === "available") {
          filtered = filtered.filter(meal => meal.available === (value === "true"));
        } else {
          filtered = filtered.filter(meal => meal[key] === value);
        }
      }
    });

    setFilteredMeals(filtered);
  };

  const handleSubmit = async (mealData) => {
    try {
      if (editingMeal) {
        await Meal.update(editingMeal.id, mealData);
      } else {
        await Meal.create(mealData);
      }
      setShowForm(false);
      setEditingMeal(null);
      await loadMeals(); // Reload meals after create/update
    } catch (error) {
      console.error('Error saving meal:', error);
    }
  };

  const handleEdit = (meal) => {
    setEditingMeal(meal);
    setShowForm(true);
  };

  const getStats = () => {
    const totalMeals = meals.length;
    const availableMeals = meals.filter(m => m.available).length;
    const chefSpecials = meals.filter(m => m.chef_special).length;
    const todayMeals = meals.filter(m => {
      const today = new Date().toISOString().split('T')[0];
      return m.available_date === today;
    }).length;
    
    return { totalMeals, availableMeals, chefSpecials, todayMeals };
  };

  const stats = getStats();

  const handleImportData = async (data) => {
    try {
      const createdMeals = [];
      for (const mealData of data) {
        try {
          const processedMealData = { ...mealData };
          // Convert string to boolean for 'available' and 'chef_special' if needed, though ExcelImporter handles boolean type correctly usually
          if (typeof processedMealData.available === 'string') {
            processedMealData.available = processedMealData.available.toLowerCase() === 'true';
          }
          if (typeof processedMealData.chef_special === 'string') {
            processedMealData.chef_special = processedMealData.chef_special.toLowerCase() === 'true';
          }
          // Ensure ingredients is an array
          if (typeof processedMealData.ingredients === 'string') {
            processedMealData.ingredients = processedMealData.ingredients.split(',').map(item => item.trim()).filter(item => item !== '');
          }

          const created = await Meal.create(processedMealData);
          createdMeals.push(created);
        } catch (error) {
          console.error(`Error creating meal ${mealData.meal_name}:`, error);
        }
      }
      
      if (createdMeals.length > 0) {
        await loadMeals();
        alert(`Successfully imported ${createdMeals.length} meals.`);
      } else {
        alert('No new meals were imported or an error occurred during import.');
      }
    } catch (error) {
      console.error('Error importing meals:', error);
      alert('Error importing meals. Please try again.');
    } finally {
      setShowImporter(false);
    }
  };

  const getMealTemplate = () => [
    {
      meal_type: "lunch",
      meal_name: "Grilled Chicken Rice",
      description: "Tender grilled chicken served with basmati rice and vegetables",
      available_date: "2024-01-15",
      category: "non_vegetarian",
      ingredients: "Chicken, Rice, Vegetables, Spices", // As comma-separated string for easy Excel input
      calories: 450,
      available: true,
      chef_special: false
    }
  ];

  return (
    <div className="p-4 md:p-6 w-full">
      <div className="max-w-7xl mx-auto space-y-8 w-full">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
        >
          <div>
            <h1 className={`text-3xl font-bold ${isDarkMode ? 'text-slate-100' : 'text-slate-900'} mb-2`}>{t('meals')}</h1>
            <p className={isDarkMode ? 'text-slate-400' : 'text-slate-600'}>{t('browseMealOptions')}</p>
          </div>
          {userRole === 'administrator' && (
            <div className="flex gap-3">
              <Button
                onClick={() => setShowImporter(true)}
                variant="outline"
                className={`border-green-300 text-green-700 hover:bg-green-50 ${isDarkMode ? 'dark:border-green-700 dark:text-green-300 dark:hover:bg-green-900' : ''}`}
              >
                <Upload className="w-4 h-4 mr-2" />
                Import Excel
              </Button>
              <Button 
                onClick={() => setShowForm(true)}
                className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 shadow-lg"
              >
                <Plus className="w-4 h-4 mr-2" />
                {t('addMeal')}
              </Button>
            </div>
          )}
        </motion.div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <Card className={`${isDarkMode ? 'bg-slate-800/90 border-slate-700' : 'bg-white/80 border-0'} backdrop-blur-sm shadow-xl`}>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className={`p-3 ${isDarkMode ? 'bg-slate-700' : 'bg-orange-100'} rounded-xl`}>
                    <Utensils className="w-6 h-6 text-orange-600" />
                  </div>
                  <div>
                    <p className={`text-2xl font-bold ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>{stats.totalMeals}</p>
                    <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>{t('totalMeals')}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <Card className={`${isDarkMode ? 'bg-slate-800/90 border-slate-700' : 'bg-white/80 border-0'} backdrop-blur-sm shadow-xl`}>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className={`p-3 ${isDarkMode ? 'bg-slate-700' : 'bg-green-100'} rounded-xl`}>
                    <Clock className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <p className={`text-2xl font-bold ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>{stats.availableMeals}</p>
                    <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>{t('available')}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <Card className={`${isDarkMode ? 'bg-slate-800/90 border-slate-700' : 'bg-white/80 border-0'} backdrop-blur-sm shadow-xl`}>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className={`p-3 ${isDarkMode ? 'bg-slate-700' : 'bg-yellow-100'} rounded-xl`}>
                    <Star className="w-6 h-6 text-yellow-600" />
                  </div>
                  <div>
                    <p className={`text-2xl font-bold ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>{stats.chefSpecials}</p>
                    <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>{t('chefSpecials')}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
            <Card className={`${isDarkMode ? 'bg-slate-800/90 border-slate-700' : 'bg-white/80 border-0'} backdrop-blur-sm shadow-xl`}>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className={`p-3 ${isDarkMode ? 'bg-slate-700' : 'bg-blue-100'} rounded-xl`}>
                    <Calendar className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <p className={`text-2xl font-bold ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>{stats.todayMeals}</p>
                    <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>{t('todayMeals')}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Search */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex flex-col md:flex-row gap-4 items-center justify-between w-full"
        >
          <div className="flex-1 max-w-md w-full">
            <div className="relative">
              <Search className="absolute start-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
              <Input
                placeholder={t('searchMeals')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={`ps-10 backdrop-blur-sm shadow-lg w-full ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white/80 border-0'}`}
              />
            </div>
          </div>
        </motion.div>

        <MealFilters filters={filters} onFiltersChange={setFilters} />

        {/* Meal Form Modal */}
        <AnimatePresence>
          {showForm && userRole === 'administrator' && (
            <MealForm
              meal={editingMeal}
              onSubmit={handleSubmit}
              onCancel={() => {
                setShowForm(false);
                setEditingMeal(null);
              }}
            />
          )}
        </AnimatePresence>

        {/* Excel Importer Modal */}
        <ExcelImporter
          isOpen={showImporter}
          onClose={() => setShowImporter(false)}
          onImport={handleImportData}
          entityName="Meal"
          jsonSchema={{
            type: "object",
            properties: {
              meal_type: { type: "string", enum: ["breakfast", "lunch", "dinner", "snack"] },
              meal_name: { type: "string" },
              description: { type: "string" },
              available_date: { type: "string", format: "date" },
              category: { type: "string", enum: ["vegetarian", "non_vegetarian", "vegan", "halal"] },
              ingredients: { type: "string" }, // Treat as string in schema, convert to array in handler
              calories: { type: "integer" },
              available: { type: "boolean" },
              chef_special: { type: "boolean" }
            },
            required: ["meal_type", "meal_name", "available_date", "category"]
          }}
          templateData={getMealTemplate()}
        />

        {/* Meals Display */}
        <MealGrid 
          meals={filteredMeals}
          isLoading={isLoading}
          onEdit={handleEdit}
          userRole={userRole}
        />
      </div>
    </div>
  );
}
