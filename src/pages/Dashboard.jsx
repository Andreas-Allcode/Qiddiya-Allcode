
import React, { useState, useEffect } from "react";
import { Room, Employee, Assignment, MaintenanceRequest } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { 
  Building2, 
  Users, 
  UserCheck, 
  Wrench, 
  TrendingUp, 
  AlertCircle,
  CheckCircle,
  Clock,
  ArrowRight,
  Calendar,
  DollarSign
} from "lucide-react";
import { motion } from "framer-motion";

import StatsGrid from "../components/dashboard/StatsGrid";
import OccupancyChart from "../components/dashboard/OccupancyChart";
import RecentActivity from "../components/dashboard/RecentActivity";
import QuickActions from "../components/dashboard/QuickActions";
import { useLanguage } from "@/components/LanguageProvider";
import { useTranslations } from "@/components/translations";

export default function Dashboard() {
  const { language } = useLanguage();
  const { t } = useTranslations(language);
  const [stats, setStats] = useState({
    totalRooms: 0,
    availableRooms: 0,
    totalEmployees: 0,
    assignedEmployees: 0,
    pendingRequests: 0,
    occupancyRate: 0
  });
  const [recentActivities, setRecentActivities] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []); 

  const loadDashboardData = async () => {
    try {
      const [rooms, employees, assignments, requests] = await Promise.all([
        Room.list(),
        Employee.list(),
        Assignment.list('-created_date', 5),
        MaintenanceRequest.list('-created_date', 5)
      ]);

      const availableRooms = rooms.filter(room => room.status === 'available').length;
      const assignedEmployees = employees.filter(emp => emp.housing_status === 'assigned').length;
      const pendingRequests = requests.filter(req => req.status === 'submitted').length;
      const occupancyRate = rooms.length > 0 ? ((rooms.length - availableRooms) / rooms.length) * 100 : 0;

      setStats({
        totalRooms: rooms.length,
        availableRooms,
        totalEmployees: employees.length,
        assignedEmployees,
        pendingRequests,
        occupancyRate: Math.round(occupancyRate)
      });

      const activities = [
        ...assignments.map(a => ({
          id: a.id,
          type: 'assignment',
          description: t('newAssignment'),
          time: a.created_date,
          status: a.status
        })),
        ...requests.map(r => ({
          id: r.id,
          type: 'maintenance',
          description: `${t('newMaintenanceRequest')}${r.request_title}`,
          time: r.created_date,
          status: r.status
        }))
      ].sort((a, b) => new Date(b.time) - new Date(a.time)).slice(0, 8);

      setRecentActivities(activities);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-green-50 p-4 md:p-6 w-full">
      <div className="max-w-7xl mx-auto space-y-8 w-full">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
        >
          <div>
            <h1 className="text-3xl font-bold text-slate-900 mb-2">{t('housingDashboard')}</h1>
            <p className="text-slate-600">{t('comprehensiveOverview')}</p>
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Calendar className="w-4 h-4" />
            <span>{new Date().toLocaleDateString(language === 'ar' ? 'ar-SA' : 'en-US', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}</span>
          </div>
        </motion.div>

        <StatsGrid stats={stats} isLoading={isLoading} />

        <div className="grid lg:grid-cols-3 gap-8 w-full">
          <div className="lg:col-span-2 space-y-8 w-full">
            <OccupancyChart stats={stats} isLoading={isLoading} />
            <RecentActivity activities={recentActivities} isLoading={isLoading} />
          </div>

          <div className="space-y-8 w-full">
            <QuickActions />
            
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
            >
              <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-xl">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-slate-900">
                    <TrendingUp className="w-5 h-5 text-green-500" />
                    {t('systemHealth')}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-600">{t('roomUtilization')}</span>
                    <Badge className="bg-green-100 text-green-700 border-green-200">
                      {stats.occupancyRate}% {t('optimal')}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-600">{t('assignmentQueue')}</span>
                    <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200">
                      {stats.totalEmployees - stats.assignedEmployees} {t('pending')}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-600">{t('maintenanceStatus')}</span>
                    <Badge className={stats.pendingRequests > 5 ? "bg-amber-100 text-amber-700 border-amber-200" : "bg-green-100 text-green-700 border-green-200"}>
                      {stats.pendingRequests > 5 ? t('attention') : t('good')}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
