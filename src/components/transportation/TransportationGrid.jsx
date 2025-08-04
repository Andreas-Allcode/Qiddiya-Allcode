import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Car, MapPin, Clock, Users, Calendar, Edit, ArrowRight } from 'lucide-react';
import { useLanguage } from '@/components/LanguageProvider';
import { useDarkMode } from '@/components/DarkModeProvider';
import { useTranslations } from '@/components/translations';

const TransportationCard = ({ route, onEdit, userRole, index }) => {
  const { language } = useLanguage();
  const { isDarkMode } = useDarkMode();
  const { t } = useTranslations(language);

  const vehicleTypeBadges = {
    bus: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
    van: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200',
    car: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
    shuttle: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="h-full"
    >
      <Card className={`flex flex-col h-full transition-all duration-300 ${isDarkMode ? 'bg-slate-800/90 border-slate-700 hover:border-blue-500' : 'bg-white/80 border-0 shadow-lg hover:shadow-xl'}`}>
        <CardHeader>
          <div className="flex justify-between items-start gap-2">
            <CardTitle className={`text-lg font-bold ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>{route.route_name}</CardTitle>
            <Badge className={route.active ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'}>
              {route.active ? t('active') : t('inactive')}
            </Badge>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-slate-400" />
            <span className={`text-sm font-medium ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>{route.departure_location}</span>
            <ArrowRight className="w-4 h-4 text-slate-400" />
            <span className={`text-sm font-medium ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>{route.destination}</span>
          </div>
        </CardHeader>
        <CardContent className="flex-grow space-y-3">
          <div className="flex items-center gap-2 text-sm">
            <Clock className={`w-4 h-4 ${isDarkMode ? 'text-blue-400' : 'text-blue-600'}`} />
            <span className={isDarkMode ? 'text-slate-300' : 'text-slate-600'}>{t('departureTime')}: {route.departure_time}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
             <Badge className={vehicleTypeBadges[route.vehicle_type]}>{t(route.vehicle_type)}</Badge>
             <div className="flex items-center gap-1">
                <Users className={`w-4 h-4 ${isDarkMode ? 'text-purple-400' : 'text-purple-600'}`} />
                <span>{route.current_bookings}/{route.capacity}</span>
             </div>
          </div>
           <div className="flex flex-wrap gap-1 text-xs">
            {route.schedule_days?.map(day => (
                <Badge key={day} variant="outline" className={isDarkMode ? 'border-slate-600' : ''}>{t(day)}</Badge>
            ))}
          </div>
        </CardContent>
        <CardFooter className="flex justify-between items-center pt-4 border-t border-slate-200 dark:border-slate-700">
            <div className={`text-sm font-semibold ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>{route.driver_name}</div>
            {userRole === 'administrator' && (
              <Button variant="ghost" size="icon" onClick={() => onEdit(route)}>
                <Edit className={`w-4 h-4 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`} />
              </Button>
            )}
        </CardFooter>
      </Card>
    </motion.div>
  );
};

export default function TransportationGrid({ routes, isLoading, onEdit, userRole }) {
  const { language } = useLanguage();
  const { t } = useTranslations(language);

  if (isLoading) {
    return <div className="text-center">{t('loading')}</div>;
  }

  if (routes.length === 0) {
    return (
      <div className="text-center py-12">
        <Car className="mx-auto h-12 w-12 text-slate-400" />
        <h3 className="mt-2 text-sm font-semibold text-slate-900 dark:text-slate-100">{t('noRoutesFound')}</h3>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{t('tryAdjustingFilters')}</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      <AnimatePresence>
        {routes.map((route, index) => (
          <TransportationCard 
            key={route.id} 
            route={route} 
            onEdit={onEdit} 
            userRole={userRole}
            index={index}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}