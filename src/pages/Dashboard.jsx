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

export default function Dashboard() {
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

      // Combine recent activities
      const activities = [
        ...assignments.map(a => ({
          id: a.id,
          type: 'assignment',
          description: `Room assigned to employee`,
          time: a.created_date,
          status: a.status
        })),
        ...requests.map(r => ({
          id: r.id,
          type: 'maintenance',
          description: r.request_title,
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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
        >
          <div>
            <h1 className="text-3xl font-bold text-slate-900 mb-2">Housing Dashboard</h1>
            <p className="text-slate-600">Comprehensive overview of staff accommodation management</p>
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Calendar className="w-4 h-4" />
            <span>{new Date().toLocaleDateString('en-SA', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}</span>
          </div>
        </motion.div>

        {/* Stats Grid */}
        <StatsGrid stats={stats} isLoading={isLoading} />

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column - Charts */}
          <div className="lg:col-span-2 space-y-8">
            <OccupancyChart stats={stats} isLoading={isLoading} />
            <RecentActivity activities={recentActivities} isLoading={isLoading} />
          </div>

          {/* Right Column - Quick Actions */}
          <div className="space-y-8">
            <QuickActions />
            
            {/* System Health */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
            >
              <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-slate-900">
                    <TrendingUp className="w-5 h-5 text-green-500" />
                    System Health
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-600">Room Utilization</span>
                    <Badge className="bg-green-100 text-green-700 border-green-200">
                      {stats.occupancyRate}% Optimal
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-600">Assignment Queue</span>
                    <Badge className="bg-blue-100 text-blue-700 border-blue-200">
                      {stats.totalEmployees - stats.assignedEmployees} Pending
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-600">Maintenance Status</span>
                    <Badge className={stats.pendingRequests > 5 ? "bg-orange-100 text-orange-700 border-orange-200" : "bg-green-100 text-green-700 border-green-200"}>
                      {stats.pendingRequests > 5 ? 'Attention' : 'Good'}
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