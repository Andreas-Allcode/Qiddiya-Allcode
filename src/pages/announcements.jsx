import React, { useState, useEffect } from "react";
import { MaintenanceRequest, Meal, Transportation, User } from "@/api/entities";
import { motion } from "framer-motion";
import { useLanguage } from "@/components/LanguageProvider";
import { useDarkMode } from "@/components/DarkModeProvider";
import { useTranslations } from "@/components/translations";
import { Calendar } from "lucide-react";

import MyRequestsSummary from "../components/announcements/MyRequestsSummary";
import TodaysMeals from "../components/announcements/TodaysMeals";
import UpcomingTransportation from "../components/announcements/UpcomingTransportation";

export default function Announcements() {
  const { language } = useLanguage();
  const { t } = useTranslations(language);
  const { isDarkMode } = useDarkMode();
  const [isLoading, setIsLoading] = useState(true);
  const [announcementData, setAnnouncementData] = useState({
    requests: [],
    meals: [],
    routes: []
  });

  useEffect(() => {
    const loadAnnouncementData = async () => {
      setIsLoading(true);
      try {
        const user = await User.me();
        const today = new Date().toISOString().split('T')[0];

        const [allRequests, allMeals, allRoutes] = await Promise.all([
          MaintenanceRequest.list('-created_date'),
          Meal.list('-date'),
          Transportation.list('departure_time')
        ]);

        // Filter data locally
        const requests = allRequests
          .filter(r => r.submitted_by === user.email && 
                      ['submitted', 'in_progress', 'acknowledged', 'escalated'].includes(r.status))
          .slice(0, 3);
        
        const meals = allMeals
          .filter(m => m.date === today)
          .slice(0, 3);
        
        const routes = allRoutes
          .filter(r => r.active === true)
          .slice(0, 3);

        setAnnouncementData({ requests, meals, routes });
      } catch (error) {
        console.error("Error loading announcement data:", error);
      } finally {
        setIsLoading(false);
      }
    };
    loadAnnouncementData();
  }, []);

  return (
    <div className="p-4 md:p-6 w-full">
      <div className="max-w-7xl mx-auto space-y-8 w-full">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
        >
          <div>
            <h1 className={`text-3xl font-bold ${isDarkMode ? 'text-slate-100' : 'text-slate-900'} mb-2`}>{t('todaysAnnouncements')}</h1>
            <p className={isDarkMode ? 'text-slate-400' : 'text-slate-600'}>{t('quickLookAtUpdates')}</p>
          </div>
          <div className={`flex items-center gap-2 text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
            <Calendar className="w-4 h-4" />
            <span>{new Date().toLocaleDateString(language === 'ar' ? 'ar-SA' : 'en-US', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}</span>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <MyRequestsSummary requests={announcementData.requests} isLoading={isLoading} />
            <TodaysMeals meals={announcementData.meals} isLoading={isLoading} />
            <UpcomingTransportation routes={announcementData.routes} isLoading={isLoading} />
        </div>
      </div>
    </div>
  );
}