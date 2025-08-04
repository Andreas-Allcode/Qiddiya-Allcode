import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Car, ArrowRight, MapPin, Clock } from 'lucide-react';
import { useLanguage } from '@/components/LanguageProvider';
import { useDarkMode } from '@/components/DarkModeProvider';
import { useTranslations } from '@/components/translations';

export default function UpcomingTransportation({ routes, isLoading }) {
  const { language } = useLanguage();
  const { isDarkMode } = useDarkMode();
  const { t } = useTranslations(language);

  const vehicleTypeColors = {
    bus: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
    van: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200',
    car: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
    shuttle: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200',
  };

  if (isLoading) {
    return <Skeleton className="h-96" />;
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
      <Card className={`h-full flex flex-col ${isDarkMode ? 'bg-slate-800/90 border-slate-700' : 'bg-white/90 border-0 shadow-xl'}`}>
        <CardHeader>
          <CardTitle className={`flex items-center gap-3 ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>
            <Car className="w-6 h-6 text-blue-500" />
            <span className="text-xl font-bold">{t('upcomingTransportation')}</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-grow">
          {routes.length > 0 ? (
            <ul className="space-y-4">
              {routes.map(route => (
                <li key={route.id} className={`p-3 rounded-lg ${isDarkMode ? 'bg-slate-800' : 'bg-slate-50'}`}>
                  <div className="flex justify-between items-center">
                    <p className={`font-semibold truncate ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>{route.route_name}</p>
                    <Badge className={vehicleTypeColors[route.vehicle_type] || 'bg-gray-200'}>{t(route.vehicle_type)}</Badge>
                  </div>
                  <div className={`flex items-center gap-2 mt-2 text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                     <Clock className="w-4 h-4" />
                     <span>{route.departure_time}</span>
                     <ArrowRight className="w-3 h-3" />
                     <MapPin className="w-4 h-4" />
                     <span className="font-medium">{route.destination}</span>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="text-center py-10">
              <Car className="w-12 h-12 mx-auto text-slate-400" />
              <p className={`mt-4 font-semibold ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>{t('noUpcomingRides')}</p>
            </div>
          )}
        </CardContent>
        <div className="p-4 mt-auto">
          <Button asChild className="w-full bg-blue-500 hover:bg-blue-600">
            <Link to={createPageUrl('Transportation')}>
              {t('viewAllRoutes')}
              <ArrowRight className="w-4 h-4 ml-2" />
            </Link>
          </Button>
        </div>
      </Card>
    </motion.div>
  );
}