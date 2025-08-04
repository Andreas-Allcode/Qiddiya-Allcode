
import React from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { TrendingUp } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { useDarkMode } from "@/components/DarkModeProvider";
import { useTranslations } from "@/components/translations";

export default function OccupancyChart({ stats, isLoading }) {
  const { language } = useLanguage();
  const { t } = useTranslations(language);
  const { isDarkMode } = useDarkMode();

  const data = [
    { name: t('occupied'), value: stats.totalRooms - stats.availableRooms, color: '#dc2626' },
    { name: t('available'), value: stats.availableRooms, color: '#10b981' },
  ];

  if (isLoading) {
    return (
      <Card className={`${isDarkMode ? 'bg-slate-800/80 border-slate-700' : 'bg-white/80 border-0'} backdrop-blur-sm shadow-xl`}>
        <CardHeader>
          <CardTitle>{t('roomOccupancyOverview')}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64 bg-slate-200 dark:bg-slate-700 animate-pulse rounded-lg" />
        </CardContent>
      </Card>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.2 }}
    >
      <Card className={`${isDarkMode ? 'bg-slate-800/80 border-slate-700' : 'bg-white/80 border-0'} backdrop-blur-sm shadow-xl`}>
        <CardHeader>
          <CardTitle className={`flex items-center gap-2 ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>
            <TrendingUp className="w-5 h-5 text-blue-500" />
            {t('roomOccupancyOverview')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-6 items-center">
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {data.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value, name) => [`${value} ${t('rooms')}`, name]}
                    contentStyle={{
                      backgroundColor: isDarkMode ? 'rgb(30 41 59)' : 'white',
                      border: `1px solid ${isDarkMode ? 'rgb(51 65 85)' : '#e2e8f0'}`,
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                      color: isDarkMode ? 'white' : 'black',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-4">
              <div className="text-center">
                <div className={`text-3xl font-bold ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>{stats.occupancyRate}%</div>
                <div className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>{t('occupancyRate')}</div>
              </div>
              <div className="space-y-3">
                {data.map((item, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-3 h-3 rounded-full" 
                        style={{ backgroundColor: item.color }}
                      />
                      <span className={`text-sm font-medium ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>{item.name}</span>
                    </div>
                    <span className={`font-semibold ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>
                      {item.value} {t('rooms')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
