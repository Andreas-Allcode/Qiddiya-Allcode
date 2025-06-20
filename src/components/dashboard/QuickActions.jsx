import React from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { 
  Plus, 
  UserPlus, 
  Calendar, 
  FileText, 
  Zap,
  ArrowRight 
} from "lucide-react";

const ActionButton = ({ to, icon: Icon, title, description, gradient, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
  >
    <Link to={to}>
      <Button 
        variant="ghost" 
        className="w-full p-6 h-auto justify-start text-left hover:bg-gradient-to-r hover:from-slate-50 hover:to-blue-50 transition-all duration-300 group"
      >
        <div className="flex items-center gap-4 w-full">
          <div className={`p-3 rounded-xl ${gradient} bg-opacity-20 group-hover:bg-opacity-30 transition-all duration-300`}>
            <Icon className={`w-5 h-5 ${gradient.replace('bg-', 'text-')}`} />
          </div>
          <div className="flex-1">
            <div className="font-semibold text-slate-900 mb-1">{title}</div>
            <div className="text-sm text-slate-500">{description}</div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-slate-600 group-hover:translate-x-1 transition-all duration-300" />
        </div>
      </Button>
    </Link>
  </motion.div>
);

export default function QuickActions() {
  const actions = [
    {
      to: createPageUrl("Rooms") + "?action=add",
      icon: Plus,
      title: "Add New Room",
      description: "Register a new accommodation room",
      gradient: "bg-blue-500",
      delay: 0.1
    },
    {
      to: createPageUrl("Employees") + "?action=add",
      icon: UserPlus,
      title: "Add Employee",
      description: "Register new staff member",
      gradient: "bg-green-500",
      delay: 0.2
    },
    {
      to: createPageUrl("Assignments") + "?action=auto",
      icon: Zap,
      title: "Auto Assignment",
      description: "Smart room allocation system",
      gradient: "bg-purple-500",
      delay: 0.3
    },
    {
      to: createPageUrl("Maintenance") + "?action=add",
      icon: FileText,
      title: "Report Issue",
      description: "Submit maintenance request",
      gradient: "bg-orange-500",
      delay: 0.4
    }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.2 }}
    >
      <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-slate-900">
            <Zap className="w-5 h-5 text-blue-500" />
            Quick Actions
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {actions.map((action, index) => (
            <ActionButton key={index} {...action} />
          ))}
        </CardContent>
      </Card>
    </motion.div>
  );
}