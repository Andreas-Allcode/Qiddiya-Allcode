
import React from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2, Users, UserCheck, Wrench, Home, TrendingUp } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useLanguage } from "@/components/LanguageProvider";
import { useDarkMode } from "@/components/DarkModeProvider";
import { useTranslations } from "@/components/translations";

const StatCard = ({ title, value, icon: Icon, gradient, trend, delay = 0, isDarkMode }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
  >
    <Card className={`${isDarkMode ? 'bg-slate-800/90 border-slate-700' : 'bg-white/90 border-0'} relative overflow-hidden backdrop-blur-sm shadow-xl hover:shadow-2xl transition-all duration-300`}>
      <div className={`absolute top-0 end-0 w-32 h-32 transform translate-x-8 rtl:-translate-x-8 -translate-y-8 ${gradient} rounded-full opacity-10`} />
      <CardHeader className="p-6">
        <div className="flex justify-between items-start">
          <div>
            <p className={`text-sm font-semibold ${isDarkMode ? 'text-slate-400' : 'text-slate-600'} uppercase tracking-wide`}>{title}</p>
            <CardTitle className={`text-3xl font-bold mt-2 ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>
              {value}
            </CardTitle>
          </div>
          <div className={`p-3 rounded-xl ${gradient} bg-opacity-20 shadow-lg`}>
            <Icon className={`w-6 h-6 ${gradient.replace('bg-', 'text-')}`} />
          </div>
        </div>
        {trend && (
          <div className="flex items-center mt-4 text-sm">
            <TrendingUp className="w-4 h-4 me-1 text-green-500" />
            <span className="text-green-600 font-semibold">{trend}</span>
          </div>
        )}
      </CardHeader>
    </Card>
  </motion.div>
);

export default function StatsGrid({ stats, isLoading }) {
  const { language } = useLanguage();
  const { t } = useTranslations(language);
  const { isDarkMode } = useDarkMode();

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {Array(4).fill(0).map((_, i) => (
          <Card key={i} className="p-6">
            <Skeleton className="h-4 w-24 mb-2" />
            <Skeleton className="h-8 w-16" />
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <StatCard
        title={t('totalRooms')}
        value={stats.totalRooms}
        icon={Building2}
        gradient="bg-green-500"
        trend={`${stats.totalRooms * 2} ${t('capacity')}`}
        delay={0.1}
        isDarkMode={isDarkMode}
      />
      <StatCard
        title={t('availableRooms')}
        value={stats.availableRooms}
        icon={Home}
        gradient="bg-emerald-500"
        trend={`${Math.round((stats.availableRooms / stats.totalRooms) * 100) || 0}% ${t('available')}`}
        delay={0.2}
        isDarkMode={isDarkMode}
      />
      <StatCard
        title={t('assignedStaff')}
        value={stats.assignedEmployees}
        icon={UserCheck}
        gradient="bg-green-600"
        trend={`${stats.totalEmployees - stats.assignedEmployees} ${t('pending')}`}
        delay={0.3}
        isDarkMode={isDarkMode}
      />
      <StatCard
        title={t('maintenanceRequests')}
        value={stats.pendingRequests}
        icon={Wrench}
        gradient="bg-amber-500"
        trend={stats.pendingRequests > 5 ? t('highVolume') : t('normal')}
        delay={0.4}
        isDarkMode={isDarkMode}
      />
    </div>
  );
}
