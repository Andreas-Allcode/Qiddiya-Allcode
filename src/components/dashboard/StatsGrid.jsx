import React from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2, Users, UserCheck, Wrench, Home, TrendingUp } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

const StatCard = ({ title, value, icon: Icon, gradient, trend, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
  >
    <Card className="relative overflow-hidden bg-white/80 backdrop-blur-sm border-0 shadow-xl hover:shadow-2xl transition-all duration-300">
      <div className={`absolute top-0 right-0 w-32 h-32 transform translate-x-8 -translate-y-8 ${gradient} rounded-full opacity-10`} />
      <CardHeader className="p-6">
        <div className="flex justify-between items-start">
          <div>
            <p className="text-sm font-semibold text-slate-600 uppercase tracking-wide">{title}</p>
            <CardTitle className="text-3xl font-bold mt-2 text-slate-900">
              {value}
            </CardTitle>
          </div>
          <div className={`p-3 rounded-xl ${gradient} bg-opacity-20 shadow-lg`}>
            <Icon className={`w-6 h-6 ${gradient.replace('bg-', 'text-')}`} />
          </div>
        </div>
        {trend && (
          <div className="flex items-center mt-4 text-sm">
            <TrendingUp className="w-4 h-4 mr-1 text-green-500" />
            <span className="text-green-600 font-semibold">{trend}</span>
          </div>
        )}
      </CardHeader>
    </Card>
  </motion.div>
);

export default function StatsGrid({ stats, isLoading }) {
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
        title="Total Rooms"
        value={stats.totalRooms}
        icon={Building2}
        gradient="bg-blue-500"
        trend="1000 capacity"
        delay={0.1}
      />
      <StatCard
        title="Available Rooms"
        value={stats.availableRooms}
        icon={Home}
        gradient="bg-green-500"
        trend={`${Math.round((stats.availableRooms / stats.totalRooms) * 100) || 0}% available`}
        delay={0.2}
      />
      <StatCard
        title="Assigned Staff"
        value={stats.assignedEmployees}
        icon={UserCheck}
        gradient="bg-purple-500"
        trend={`${stats.totalEmployees - stats.assignedEmployees} pending`}
        delay={0.3}
      />
      <StatCard
        title="Maintenance Requests"
        value={stats.pendingRequests}
        icon={Wrench}
        gradient="bg-orange-500"
        trend={stats.pendingRequests > 5 ? "High volume" : "Normal"}
        delay={0.4}
      />
    </div>
  );
}