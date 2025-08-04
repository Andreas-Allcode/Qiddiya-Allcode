import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Wrench, ArrowRight, ClipboardList } from 'lucide-react';
import { useLanguage } from '@/components/LanguageProvider';
import { useDarkMode } from '@/components/DarkModeProvider';
import { useTranslations } from '@/components/translations';
import { formatDistanceToNow } from 'date-fns';
import { arSA, enUS } from "date-fns/locale";

export default function MyRequestsSummary({ requests, isLoading }) {
  const { language } = useLanguage();
  const { isDarkMode } = useDarkMode();
  const { t } = useTranslations(language);
  const locale = language === 'ar' ? arSA : enUS;

  const statusColors = {
    submitted: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
    in_progress: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
    acknowledged: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
    escalated: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
  };

  if (isLoading) {
    return <Skeleton className="h-96" />;
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
      <Card className={`h-full flex flex-col ${isDarkMode ? 'bg-slate-800/90 border-slate-700' : 'bg-white/90 border-0 shadow-xl'}`}>
        <CardHeader>
          <CardTitle className={`flex items-center gap-3 ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>
            <Wrench className="w-6 h-6 text-orange-500" />
            <span className="text-xl font-bold">{t('myOpenRequests')}</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-grow">
          {requests.length > 0 ? (
            <ul className="space-y-4">
              {requests.map(req => (
                <li key={req.id} className={`p-3 rounded-lg ${isDarkMode ? 'bg-slate-800' : 'bg-slate-50'}`}>
                  <div className="flex justify-between items-start">
                    <p className={`font-semibold truncate ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>{req.request_title}</p>
                    <Badge className={`${statusColors[req.status] || 'bg-gray-200'}`}>{t(req.status)}</Badge>
                  </div>
                  <p className={`text-sm mt-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                    {formatDistanceToNow(new Date(req.created_date), { addSuffix: true, locale })}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <div className="text-center py-10">
              <ClipboardList className="w-12 h-12 mx-auto text-slate-400" />
              <p className={`mt-4 font-semibold ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>{t('noOpenRequests')}</p>
            </div>
          )}
        </CardContent>
        <div className="p-4 mt-auto">
          <Button asChild className="w-full bg-orange-500 hover:bg-orange-600">
            <Link to={createPageUrl('Maintenance')}>
              {t('viewAllRequests')}
              <ArrowRight className="w-4 h-4 ml-2" />
            </Link>
          </Button>
        </div>
      </Card>
    </motion.div>
  );
}