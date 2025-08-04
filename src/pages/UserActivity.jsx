
import React, { useState, useEffect } from "react";
import { User } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { History, Shield, User as UserIcon, RefreshCw } from "lucide-react";
import { motion } from "framer-motion";
import { format, formatDistanceToNow } from "date-fns";
import { enUS, arSA } from "date-fns/locale";
import { useLanguage } from "@/components/LanguageProvider";
import { useDarkMode } from "@/components/DarkModeProvider";
import { useTranslations } from "@/components/translations";

export default function UserActivity() {
  const { language } = useLanguage();
  const { t } = useTranslations(language);
  const { isDarkMode } = useDarkMode();
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadUsers = async () => {
    setIsLoading(true);
    try {
      const usersData = await User.list("-created_date"); // Sort by most recent first
      setUsers(usersData);
    } catch (error) {
      console.error("Error loading users:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const locale = language === 'ar' ? arSA : enUS;

  const renderLoadingSkeleton = () => (
    Array.from({ length: 5 }).map((_, index) => (
      <TableRow key={index}>
        <TableCell><Skeleton className="h-6 w-full" /></TableCell>
        <TableCell><Skeleton className="h-6 w-full" /></TableCell>
        <TableCell><Skeleton className="h-6 w-full" /></TableCell>
        <TableCell><Skeleton className="h-6 w-full" /></TableCell>
        <TableCell><Skeleton className="h-6 w-full" /></TableCell>
      </TableRow>
    ))
  );

  return (
    <div className="p-4 md:p-6 w-full">
      <div className="max-w-7xl mx-auto space-y-8 w-full">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
        >
          <div>
            <h1 className={`text-3xl font-bold ${isDarkMode ? 'text-slate-100' : 'text-slate-900'} mb-2`}>
              {t('userActivityLog')}
            </h1>
            <p className={isDarkMode ? 'text-slate-400' : 'text-slate-600'}>
              {t('trackUserLogins')}
            </p>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className={`${isDarkMode ? 'bg-slate-800/90 border-slate-700' : 'bg-white/80 border-0'} backdrop-blur-sm shadow-xl`}>
            <CardHeader>
              <CardTitle className={`flex items-center gap-2 ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>
                <History className="w-5 h-5" />
                {t('userActivity')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className={isDarkMode ? 'hover:bg-slate-700/50' : 'hover:bg-slate-50'}>
                      <TableHead className="font-semibold">{t('fullName')}</TableHead>
                      <TableHead className="font-semibold">{t('emailAddress')}</TableHead>
                      <TableHead className="font-semibold">{t('role')}</TableHead>
                      <TableHead className="font-semibold">{t('joined')}</TableHead>
                      <TableHead className="font-semibold">{t('lastSeen')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {isLoading ? renderLoadingSkeleton() : (
                      users.map(user => (
                        <TableRow key={user.id} className={isDarkMode ? 'border-slate-700 hover:bg-slate-700/50' : 'hover:bg-slate-50'}>
                          <TableCell className="font-medium">{user.full_name}</TableCell>
                          <TableCell className={isDarkMode ? 'text-slate-300' : 'text-slate-600'}>{user.email}</TableCell>
                          <TableCell>
                            <Badge className={user.app_role === 'administrator'
                              ? (isDarkMode ? 'bg-blue-900 text-blue-200' : 'bg-blue-100 text-blue-700')
                              : (isDarkMode ? 'bg-green-900 text-green-200' : 'bg-green-100 text-green-700')
                            }>
                              {user.app_role === 'administrator' ? <Shield className="w-3 h-3 mr-1" /> : <UserIcon className="w-3 h-3 mr-1" />}
                              {t(user.app_role) || 'N/A'}
                            </Badge>
                          </TableCell>
                          <TableCell className={isDarkMode ? 'text-slate-400' : 'text-slate-500'}>
                            {format(new Date(user.created_date), 'dd MMM yyyy')}
                          </TableCell>
                          <TableCell className={isDarkMode ? 'text-slate-400' : 'text-slate-500'}>
                            {/* If last_seen_at exists, use it. Otherwise, fall back to created_date. */}
                            {formatDistanceToNow(new Date(user.last_seen_at || user.created_date), { addSuffix: true, locale })}
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
