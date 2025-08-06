
import React from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { UserCheck, Wrench, Clock } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { arSA, enUS } from "date-fns/locale";
import { Skeleton } from "@/components/ui/skeleton";
import { useLanguage } from "@/components/LanguageProvider";
import { useDarkMode } from "@/components/DarkModeProvider";
import { useTranslations } from "@/components/translations";

const ActivityItem = ({ activity, index, locale, t, isDarkMode }) => {
  const getIcon = (type) => {
    switch (type) {
      case 'assignment':
        return <UserCheck className="w-4 h-4 text-red-500" />;
      case 'maintenance':
        return <Wrench className="w-4 h-4 text-orange-500" />;
      default:
        return <Clock className="w-4 h-4 text-slate-400" />;
    }
  };

  const getStatusBadge = (status) => {
    const statusConfigLight = {
      'active': { className: 'bg-red-100 text-red-700 border-red-200' },
      'pending': { className: 'bg-yellow-100 text-yellow-700 border-yellow-200' },
      'submitted': { className: 'bg-orange-100 text-orange-700 border-orange-200' },
      'in_progress': { className: 'bg-purple-100 text-purple-700 border-purple-200' },
      'completed': { className: 'bg-green-100 text-green-700 border-green-200' },
    };
    
    const statusConfigDark = {
        'active': { className: 'bg-red-900 text-red-200' },
        'pending': { className: 'bg-yellow-900 text-yellow-200' },
        'submitted': { className: 'bg-orange-900 text-orange-200' },
        'in_progress': { className: 'bg-purple-900 text-purple-200' },
        'completed': { className: 'bg-green-900 text-green-200' },
    };

    const config = isDarkMode 
      ? (statusConfigDark[status] || statusConfigDark.pending)
      : (statusConfigLight[status] || statusConfigLight.pending);
    return <Badge className={config.className}>{t(status)}</Badge>;
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.1 }}
      className={`flex items-center gap-4 p-4 rounded-lg transition-colors duration-200 ${isDarkMode ? 'bg-slate-800 hover:bg-slate-700' : 'bg-slate-50 hover:bg-slate-100'}`}
    >
      <div className={`p-2 rounded-lg shadow-sm ${isDarkMode ? 'bg-slate-700' : 'bg-white'}`}>
        {getIcon(activity.type)}
      </div>
      <div className="flex-1 min-w-0">
        <p className={`font-medium truncate ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>{activity.description}</p>
        <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
          {activity.time && !isNaN(new Date(activity.time)) 
            ? formatDistanceToNow(new Date(activity.time), { addSuffix: true, locale })
            : t('timeNotAvailable')
          }
        </p>
      </div>
      {getStatusBadge(activity.status)}
    </motion.div>
  );
};

export default function RecentActivity({ activities, isLoading }) {
  const { language } = useLanguage();
  const { t } = useTranslations(language);
  const { isDarkMode } = useDarkMode();
  const locale = language === 'ar' ? arSA : enUS;

  if (isLoading) {
    return (
      <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl">
        <CardHeader>
          <CardTitle>{t('recentActivity')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {Array(5).fill(0).map((_, i) => (
            <div key={i} className="flex items-center gap-4 p-4">
              <Skeleton className="w-8 h-8 rounded-lg" />
              <div className="flex-1">
                <Skeleton className="h-4 w-3/4 mb-2" />
                <Skeleton className="h-3 w-1/2" />
              </div>
              <Skeleton className="h-6 w-16 rounded-full" />
            </div>
          ))}
        </CardContent>
      </Card>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.3 }}
    >
      <Card className={`${isDarkMode ? 'bg-slate-800/80 border-slate-700' : 'bg-white/80 border-0'} backdrop-blur-sm shadow-xl`}>
        <CardHeader>
          <CardTitle className={`flex items-center gap-2 ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>
            <Clock className="w-5 h-5 text-slate-600" />
            {t('recentActivity')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {activities.length > 0 ? (
            <div className="space-y-3">
              {activities.map((activity, index) => (
                <ActivityItem key={activity.id} activity={activity} index={index} locale={locale} t={t} isDarkMode={isDarkMode} />
              ))}
            </div>
          ) : (
            <div className={`text-center py-8 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              <Clock className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>{t('noRecentActivity')}</p>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
